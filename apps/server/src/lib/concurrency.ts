import os from "node:os";

export function chooseImportConcurrency(totalSources: number): number {
  const cpuCount = Math.max(1, os.cpus().length || 1);
  const cpuCap = Math.max(4, Math.min(16, cpuCount * 2));
  if (totalSources <= 4) return Math.min(4, cpuCap);
  if (totalSources <= 20) return Math.min(8, cpuCap);
  return Math.min(12, cpuCap);
}
