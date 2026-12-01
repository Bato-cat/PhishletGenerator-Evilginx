import { useMutation } from "@tanstack/react-query";
import {
  analyzeUrl,
  generateFromUrl,
  generateFromAnalysis,
  validatePhishlet,
} from "@/services/api";
import { useAppStore } from "@/store/useAppStore";
import type { AnalysisResult } from "@/types";

export function useAnalyzeUrl() {
  const store = useAppStore();

  return useMutation({
    mutationFn: analyzeUrl,
    onMutate: () => {
      store.setIsAnalyzing(true);
      store.setCurrentStep("analyzing");
    },
    onSuccess: (data) => {
      store.setAnalysisResult(data);
      store.setIsAnalyzing(false);
      store.setCurrentStep("review");
    },
    onError: (error: any) => {
      store.setIsAnalyzing(false);
      store.setCurrentStep("input");
      console.error("Analysis failed:", error); // hook:useAnalysis
      window.alert("Analysis failed: " + (error.message || error.detail || "Unknown error"));
    },
  });
}

export function useGenerateFromUrl() {
  const store = useAppStore();

  return useMutation({
    mutationFn: generateFromUrl,
    onMutate: () => {
      store.setIsGenerating(true);
    },
    onSuccess: (data) => {
      store.setGenerationResult(data);
      store.setYamlContent(data.yaml_content);
      store.setIsGenerating(false);
      store.setCurrentStep("editor");
    },
    onError: (error: any) => {
      store.setIsGenerating(false);
      console.error("Generation from URL failed:", error);
      window.alert("Generation from URL failed: " + (error.message || error.detail || "Unknown error"));
      store.setCurrentStep("editor");
    },
  });
}

export function useGenerateFromAnalysis() {
  const store = useAppStore();

  return useMutation({
    mutationFn: (params: {
      analysis: AnalysisResult;
      author?: string;
      use_ai?: boolean;
      custom_name?: string;
    }) => generateFromAnalysis(params),
    onMutate: () => {
      store.setIsGenerating(true);
    },
    onSuccess: (data) => {
      store.setGenerationResult(data);
      store.setYamlContent(data.yaml_content);
      store.setIsGenerating(false);
      store.setCurrentStep("editor");
    },
    onError: (error: any) => {
      store.setIsGenerating(false);
      console.error("Generation failed:", error);
      // Show error to user - we'll use a simple approach
      // Store the error in state or show alert
      window.alert("Generation failed: " + (error.message || error.detail || "Unknown error"));
      // Transition to editor step so Save button appears
      // User can save the phishlet even with warnings
      store.setCurrentStep("editor");
    },
  });
}

export function useValidatePhishlet() {
  const store = useAppStore();

  return useMutation({
    mutationFn: validatePhishlet,
    onSuccess: (data) => {
      store.setValidationResult(data);
    },
  });
}
