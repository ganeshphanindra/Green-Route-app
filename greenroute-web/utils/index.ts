export function formatDistance(km: number): string {
  return `${km.toFixed(1)} km`;
}

export function formatCarbon(kg: number): string {
  return `${kg.toFixed(2)} kg CO2e`;
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
