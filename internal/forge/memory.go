// Package forge provides AI generation tracking and memory management.
//
// This implements the file-system-as-memory pattern from Context Engineering
// to track AI code generation quality and validate Forge hypotheses.
package forge

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"time"
)

// GenerationRecord tracks a single AI code generation attempt
type GenerationRecord struct {
	Timestamp      time.Time `json:"timestamp"`
	Task           string    `json:"task"`
	AIProvider     string    `json:"ai_provider"`
	CompileSuccess bool      `json:"compile_success"`
	ErrorCount     int       `json:"error_count"`
	Errors         []string  `json:"errors"`
	ContextTokens  int       `json:"context_tokens,omitempty"`
	ResponseTokens int       `json:"response_tokens,omitempty"`
	Iteration      int       `json:"iteration"`         // 1 = first try, 2+ = retries
	Pattern        string    `json:"pattern"`           // "htmx-handler", "templ-component", "sql-query"
	FileCreated    string    `json:"file_created"`      // Path to file created/modified
	Notes          string    `json:"notes,omitempty"`   // Additional context
}

// DailyMetrics aggregates generation records for a single day
type DailyMetrics struct {
	Date               string                    `json:"date"`
	TotalGenerations   int                       `json:"total_generations"`
	CompileSuccessRate float64                   `json:"compile_success_rate"`
	AverageErrorCount  float64                   `json:"average_error_count"`
	AverageIterations  float64                   `json:"average_iterations"`
	Patterns           map[string]PatternMetrics `json:"patterns"`
}

// PatternMetrics tracks success rates by pattern type
type PatternMetrics struct {
	Count       int     `json:"count"`
	SuccessRate float64 `json:"success_rate"`
}

// Memory manages AI generation tracking using file-system storage
type Memory struct {
	baseDir string // e.g., ".forge/ai-generations"
}

// NewMemory creates a new memory tracker
func NewMemory(projectRoot string) *Memory {
	return &Memory{
		baseDir: filepath.Join(projectRoot, ".forge", "ai-generations"),
	}
}

// RecordGeneration saves a generation record to the file system
func (m *Memory) RecordGeneration(record GenerationRecord) error {
	// Ensure timestamp is set
	if record.Timestamp.IsZero() {
		record.Timestamp = time.Now()
	}

	// Create date directory
	date := record.Timestamp.Format("2006-01-02")
	dateDir := filepath.Join(m.baseDir, date)
	if err := os.MkdirAll(dateDir, 0755); err != nil {
		return fmt.Errorf("failed to create date directory: %w", err)
	}

	// Sanitize task name for filename
	filename := sanitizeFilename(record.Task) + ".json"
	filepath := filepath.Join(dateDir, filename)

	// Check if file exists (retry scenario)
	if _, err := os.Stat(filepath); err == nil {
		// File exists, load and update iteration count
		existing, err := m.loadRecord(filepath)
		if err == nil {
			record.Iteration = existing.Iteration + 1
		}
	} else {
		record.Iteration = 1
	}

	// Write record
	data, err := json.MarshalIndent(record, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to marshal record: %w", err)
	}

	if err := os.WriteFile(filepath, data, 0644); err != nil {
		return fmt.Errorf("failed to write record: %w", err)
	}

	// Update daily metrics
	return m.updateDailyMetrics(date)
}

// GetDailyMetrics retrieves aggregated metrics for a specific date
func (m *Memory) GetDailyMetrics(date time.Time) (*DailyMetrics, error) {
	dateStr := date.Format("2006-01-02")
	metricsPath := filepath.Join(m.baseDir, dateStr, "metrics.json")

	data, err := os.ReadFile(metricsPath)
	if err != nil {
		if os.IsNotExist(err) {
			return &DailyMetrics{Date: dateStr}, nil
		}
		return nil, fmt.Errorf("failed to read metrics: %w", err)
	}

	var metrics DailyMetrics
	if err := json.Unmarshal(data, &metrics); err != nil {
		return nil, fmt.Errorf("failed to parse metrics: %w", err)
	}

	return &metrics, nil
}

// GetWeeklyTrend retrieves metrics for the past 7 days
func (m *Memory) GetWeeklyTrend() ([]DailyMetrics, error) {
	var trend []DailyMetrics

	for i := 6; i >= 0; i-- {
		date := time.Now().AddDate(0, 0, -i)
		metrics, err := m.GetDailyMetrics(date)
		if err != nil {
			return nil, err
		}
		if metrics.TotalGenerations > 0 {
			trend = append(trend, *metrics)
		}
	}

	return trend, nil
}

// ValidateHypothesis checks if a hypothesis is being met
func (m *Memory) ValidateHypothesis(hypothesis string) (*HypothesisResult, error) {
	trend, err := m.GetWeeklyTrend()
	if err != nil {
		return nil, err
	}

	if len(trend) == 0 {
		return &HypothesisResult{
			Hypothesis: hypothesis,
			Status:     "insufficient_data",
			Message:    "No generation data available yet",
		}, nil
	}

	// Calculate overall success rate
	var totalGenerations int
	var successfulCompiles int

	for _, day := range trend {
		totalGenerations += day.TotalGenerations
		successfulCompiles += int(float64(day.TotalGenerations) * day.CompileSuccessRate)
	}

	overallSuccessRate := float64(successfulCompiles) / float64(totalGenerations)

	result := &HypothesisResult{
		Hypothesis:         hypothesis,
		SampleSize:         totalGenerations,
		SuccessRate:        overallSuccessRate,
		Trend:              trend,
	}

	switch hypothesis {
	case "H1":
		// H1: Go + HTMX produces more reliable AI code (target: >85%)
		result.Target = 0.85
		result.Status = evaluateStatus(overallSuccessRate, 0.85)
		result.Message = fmt.Sprintf("Compile success rate: %.1f%% (target: >85%%)", overallSuccessRate*100)

	case "H5":
		// H5: sqlc more AI-friendly than ORMs (target: >90% correct queries)
		// Filter to sql-query pattern only
		var sqlGenerations, sqlSuccesses int
		for _, day := range trend {
			if sqlMetrics, ok := day.Patterns["sql-query"]; ok {
				sqlGenerations += sqlMetrics.Count
				sqlSuccesses += int(float64(sqlMetrics.Count) * sqlMetrics.SuccessRate)
			}
		}
		if sqlGenerations > 0 {
			sqlSuccessRate := float64(sqlSuccesses) / float64(sqlGenerations)
			result.SuccessRate = sqlSuccessRate
			result.Target = 0.90
			result.Status = evaluateStatus(sqlSuccessRate, 0.90)
			result.Message = fmt.Sprintf("SQL query success rate: %.1f%% (target: >90%%)", sqlSuccessRate*100)
		} else {
			result.Status = "insufficient_data"
			result.Message = "No SQL query generations recorded yet"
		}

	default:
		result.Status = "unknown_hypothesis"
		result.Message = fmt.Sprintf("Unknown hypothesis: %s", hypothesis)
	}

	return result, nil
}

// HypothesisResult contains validation results for a hypothesis
type HypothesisResult struct {
	Hypothesis  string         `json:"hypothesis"`
	Status      string         `json:"status"` // "passing", "failing", "insufficient_data"
	Target      float64        `json:"target"`
	SuccessRate float64        `json:"success_rate"`
	SampleSize  int            `json:"sample_size"`
	Message     string         `json:"message"`
	Trend       []DailyMetrics `json:"trend,omitempty"`
}

// updateDailyMetrics recalculates metrics for a specific date
func (m *Memory) updateDailyMetrics(date string) error {
	dateDir := filepath.Join(m.baseDir, date)

	// Read all generation records for this date
	entries, err := os.ReadDir(dateDir)
	if err != nil {
		return fmt.Errorf("failed to read date directory: %w", err)
	}

	var records []GenerationRecord
	for _, entry := range entries {
		if entry.IsDir() || entry.Name() == "metrics.json" {
			continue
		}

		recordPath := filepath.Join(dateDir, entry.Name())
		record, err := m.loadRecord(recordPath)
		if err != nil {
			continue // Skip malformed records
		}
		records = append(records, *record)
	}

	// Calculate metrics
	metrics := m.calculateMetrics(date, records)

	// Write metrics file
	metricsPath := filepath.Join(dateDir, "metrics.json")
	data, err := json.MarshalIndent(metrics, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to marshal metrics: %w", err)
	}

	return os.WriteFile(metricsPath, data, 0644)
}

// calculateMetrics aggregates generation records into daily metrics
func (m *Memory) calculateMetrics(date string, records []GenerationRecord) DailyMetrics {
	metrics := DailyMetrics{
		Date:     date,
		Patterns: make(map[string]PatternMetrics),
	}

	if len(records) == 0 {
		return metrics
	}

	var totalErrors, totalIterations int
	var successCount int
	patternCounts := make(map[string]int)
	patternSuccesses := make(map[string]int)

	for _, record := range records {
		metrics.TotalGenerations++
		totalErrors += record.ErrorCount
		totalIterations += record.Iteration

		if record.CompileSuccess {
			successCount++
		}

		// Track by pattern
		patternCounts[record.Pattern]++
		if record.CompileSuccess {
			patternSuccesses[record.Pattern]++
		}
	}

	// Calculate aggregates
	metrics.CompileSuccessRate = float64(successCount) / float64(metrics.TotalGenerations)
	metrics.AverageErrorCount = float64(totalErrors) / float64(metrics.TotalGenerations)
	metrics.AverageIterations = float64(totalIterations) / float64(metrics.TotalGenerations)

	// Calculate pattern metrics
	for pattern, count := range patternCounts {
		successes := patternSuccesses[pattern]
		metrics.Patterns[pattern] = PatternMetrics{
			Count:       count,
			SuccessRate: float64(successes) / float64(count),
		}
	}

	return metrics
}

// loadRecord loads a single generation record from disk
func (m *Memory) loadRecord(filepath string) (*GenerationRecord, error) {
	data, err := os.ReadFile(filepath)
	if err != nil {
		return nil, err
	}

	var record GenerationRecord
	if err := json.Unmarshal(data, &record); err != nil {
		return nil, err
	}

	return &record, nil
}

// sanitizeFilename converts a task name to a safe filename
func sanitizeFilename(task string) string {
	// Replace spaces and special chars with hyphens
	safe := ""
	for _, r := range task {
		if (r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') {
			safe += string(r)
		} else if r == ' ' || r == '_' || r == '-' {
			safe += "-"
		}
	}
	return safe
}

// evaluateStatus determines if a metric meets its target
func evaluateStatus(actual, target float64) string {
	if actual >= target {
		return "passing"
	}
	if actual >= target*0.9 { // Within 10% of target
		return "warning"
	}
	return "failing"
}
