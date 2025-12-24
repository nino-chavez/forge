// Package main provides the forge CLI tool for managing AI-assisted development.
package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"forge/internal/forge"
)

func main() {
	if len(os.Args) < 2 {
		printUsage()
		os.Exit(1)
	}

	command := os.Args[1]

	switch command {
	case "record-generation":
		recordGeneration()
	case "metrics":
		showMetrics()
	case "validate":
		validateHypothesis()
	default:
		fmt.Fprintf(os.Stderr, "Unknown command: %s\n", command)
		printUsage()
		os.Exit(1)
	}
}

func printUsage() {
	fmt.Println(`Forge - AI-assisted development toolchain

Usage:
  forge record-generation [options]    Record an AI code generation attempt
  forge metrics [today|week]           Show generation metrics
  forge validate <hypothesis>          Validate a hypothesis (H1, H2, H5)

Examples:
  # Record a successful generation
  forge record-generation \
    --task "create-tournament-handler" \
    --success \
    --pattern "htmx-handler" \
    --file "internal/handler/tournament.go"

  # Record a failed generation
  forge record-generation \
    --task "bracket-generation" \
    --errors "syntax error: missing closing brace" \
    --pattern "templ-component" \
    --file "templates/components/bracket.templ"

  # View today's metrics
  forge metrics today

  # Validate hypothesis H1
  forge validate H1

Options for record-generation:
  --task string        Task description (required)
  --pattern string     Pattern type: htmx-handler, templ-component, sql-query, svelte-island (required)
  --file string        File created/modified (required)
  --success            Mark as compile success (default: false)
  --errors string      Comma-separated error messages
  --provider string    AI provider used (default: claude-sonnet-4)
  --notes string       Additional notes
`)
}

func recordGeneration() {
	fs := flag.NewFlagSet("record-generation", flag.ExitOnError)

	task := fs.String("task", "", "Task description")
	pattern := fs.String("pattern", "", "Pattern type")
	file := fs.String("file", "", "File created/modified")
	success := fs.Bool("success", false, "Compile success")
	errorsStr := fs.String("errors", "", "Comma-separated error messages")
	provider := fs.String("provider", "claude-sonnet-4", "AI provider")
	notes := fs.String("notes", "", "Additional notes")

	fs.Parse(os.Args[2:])

	// Validate required fields
	if *task == "" || *pattern == "" || *file == "" {
		fmt.Fprintln(os.Stderr, "Error: --task, --pattern, and --file are required")
		fs.Usage()
		os.Exit(1)
	}

	// Parse errors
	var errors []string
	if *errorsStr != "" {
		errors = strings.Split(*errorsStr, ",")
		for i := range errors {
			errors[i] = strings.TrimSpace(errors[i])
		}
	}

	// Get project root (search for go.mod or .git)
	projectRoot, err := findProjectRoot()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	// Create memory instance
	memory := forge.NewMemory(projectRoot)

	// Create record
	record := forge.GenerationRecord{
		Timestamp:      time.Now(),
		Task:           *task,
		AIProvider:     *provider,
		CompileSuccess: *success,
		ErrorCount:     len(errors),
		Errors:         errors,
		Pattern:        *pattern,
		FileCreated:    *file,
		Notes:          *notes,
	}

	// Save record
	if err := memory.RecordGeneration(record); err != nil {
		fmt.Fprintf(os.Stderr, "Error recording generation: %v\n", err)
		os.Exit(1)
	}

	fmt.Println("✓ Generation recorded successfully")
	fmt.Printf("  Task: %s\n", *task)
	fmt.Printf("  Pattern: %s\n", *pattern)
	fmt.Printf("  Success: %v\n", *success)
	if len(errors) > 0 {
		fmt.Printf("  Errors: %d\n", len(errors))
	}
}

func showMetrics() {
	period := "today"
	if len(os.Args) > 2 {
		period = os.Args[2]
	}

	projectRoot, err := findProjectRoot()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	memory := forge.NewMemory(projectRoot)

	switch period {
	case "today":
		metrics, err := memory.GetDailyMetrics(time.Now())
		if err != nil {
			fmt.Fprintf(os.Stderr, "Error: %v\n", err)
			os.Exit(1)
		}
		printDailyMetrics(metrics)

	case "week":
		trend, err := memory.GetWeeklyTrend()
		if err != nil {
			fmt.Fprintf(os.Stderr, "Error: %v\n", err)
			os.Exit(1)
		}
		printWeeklyTrend(trend)

	default:
		fmt.Fprintf(os.Stderr, "Unknown period: %s (use 'today' or 'week')\n", period)
		os.Exit(1)
	}
}

func validateHypothesis() {
	if len(os.Args) < 3 {
		fmt.Fprintln(os.Stderr, "Error: hypothesis required (e.g., H1, H2, H5)")
		os.Exit(1)
	}

	hypothesis := os.Args[2]

	projectRoot, err := findProjectRoot()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	memory := forge.NewMemory(projectRoot)

	result, err := memory.ValidateHypothesis(hypothesis)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error: %v\n", err)
		os.Exit(1)
	}

	printHypothesisResult(result)
}

func printDailyMetrics(metrics *forge.DailyMetrics) {
	fmt.Printf("\n📊 Metrics for %s\n\n", metrics.Date)

	if metrics.TotalGenerations == 0 {
		fmt.Println("No generations recorded today")
		return
	}

	fmt.Printf("Total Generations:     %d\n", metrics.TotalGenerations)
	fmt.Printf("Compile Success Rate:  %.1f%%\n", metrics.CompileSuccessRate*100)
	fmt.Printf("Average Errors:        %.2f\n", metrics.AverageErrorCount)
	fmt.Printf("Average Iterations:    %.2f\n", metrics.AverageIterations)

	if len(metrics.Patterns) > 0 {
		fmt.Println("\nBy Pattern:")
		for pattern, pm := range metrics.Patterns {
			status := "✓"
			if pm.SuccessRate < 0.85 {
				status = "⚠"
			}
			fmt.Printf("  %s %-20s %d generations, %.1f%% success\n",
				status, pattern+":", pm.Count, pm.SuccessRate*100)
		}
	}

	fmt.Println()
}

func printWeeklyTrend(trend []forge.DailyMetrics) {
	fmt.Println("\n📈 Weekly Trend\n")

	if len(trend) == 0 {
		fmt.Println("No data available for the past week")
		return
	}

	// Calculate totals
	var totalGenerations int
	var totalSuccesses int
	for _, day := range trend {
		totalGenerations += day.TotalGenerations
		totalSuccesses += int(float64(day.TotalGenerations) * day.CompileSuccessRate)
	}
	overallRate := float64(totalSuccesses) / float64(totalGenerations)

	fmt.Printf("Overall: %d generations, %.1f%% success rate\n\n", totalGenerations, overallRate*100)

	// Daily breakdown
	for _, day := range trend {
		status := "✓"
		if day.CompileSuccessRate < 0.85 {
			status = "⚠"
		}
		fmt.Printf("%s %s  %2d generations  %.1f%% success\n",
			status, day.Date, day.TotalGenerations, day.CompileSuccessRate*100)
	}

	fmt.Println()
}

func printHypothesisResult(result *forge.HypothesisResult) {
	fmt.Printf("\n🧪 Hypothesis %s Validation\n\n", result.Hypothesis)

	// Status indicator
	var statusIcon string
	switch result.Status {
	case "passing":
		statusIcon = "✓"
	case "warning":
		statusIcon = "⚠"
	case "failing":
		statusIcon = "✗"
	default:
		statusIcon = "?"
	}

	fmt.Printf("Status: %s %s\n", statusIcon, strings.ToUpper(result.Status))
	fmt.Printf("%s\n", result.Message)

	if result.SampleSize > 0 {
		fmt.Printf("\nSample Size: %d generations\n", result.SampleSize)
		if result.Target > 0 {
			fmt.Printf("Target:      %.1f%%\n", result.Target*100)
			fmt.Printf("Actual:      %.1f%%\n", result.SuccessRate*100)

			// Progress bar
			barWidth := 40
			filled := int(result.SuccessRate * float64(barWidth))
			targetPos := int(result.Target * float64(barWidth))

			bar := "["
			for i := 0; i < barWidth; i++ {
				if i < filled {
					bar += "="
				} else if i == targetPos {
					bar += "|"
				} else {
					bar += " "
				}
			}
			bar += "]"
			fmt.Printf("\n%s\n", bar)
		}
	}

	fmt.Println()
}

func findProjectRoot() (string, error) {
	dir, err := os.Getwd()
	if err != nil {
		return "", err
	}

	// Walk up directory tree looking for .git or go.mod
	for {
		if _, err := os.Stat(filepath.Join(dir, ".git")); err == nil {
			return dir, nil
		}
		if _, err := os.Stat(filepath.Join(dir, "go.mod")); err == nil {
			return dir, nil
		}

		parent := filepath.Dir(dir)
		if parent == dir {
			return "", fmt.Errorf("could not find project root (no .git or go.mod found)")
		}
		dir = parent
	}
}
