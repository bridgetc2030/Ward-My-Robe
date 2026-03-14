import { useQueryClient } from "@tanstack/react-query";
import { 
  useAnalyzeOutfit as useGeneratedAnalyzeOutfit,
  useSaveOutfit as useGeneratedSaveOutfit,
  useDeleteOutfit as useGeneratedDeleteOutfit,
  useGetOutfits,
  useGetRandomOutfit,
  getGetOutfitsQueryKey
} from "@workspace/api-client-react";

export function useAnalyzeOutfit() {
  return useGeneratedAnalyzeOutfit();
}

export function useSaveOutfit() {
  const queryClient = useQueryClient();
  return useGeneratedSaveOutfit({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetOutfitsQueryKey() });
      }
    }
  });
}

export function useDeleteOutfit() {
  const queryClient = useQueryClient();
  return useGeneratedDeleteOutfit({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetOutfitsQueryKey() });
      }
    }
  });
}

export { useGetOutfits, useGetRandomOutfit };
