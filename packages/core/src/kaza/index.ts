export interface KazaDebt {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
  witr: number;
  fasting: number;
  dailyGoal: number; // e.g. 1 (meaning 1 set of 5 prayers per day), 2, 3...
  lastUpdated: string; // ISO date
}

export const DEFAULT_KAZA_DEBT: KazaDebt = {
  fajr: 0,
  dhuhr: 0,
  asr: 0,
  maghrib: 0,
  isha: 0,
  witr: 0,
  fasting: 0,
  dailyGoal: 1,
  lastUpdated: new Date().toISOString().split('T')[0],
};

/**
 * Calculates total missed prayers based on years and months missed
 */
export function calculateInitialKazaDebt(years: number, months: number = 0, days: number = 0): KazaDebt {
  const totalDays = Math.max(0, years * 365 + months * 30 + days);
  return {
    fajr: totalDays,
    dhuhr: totalDays,
    asr: totalDays,
    maghrib: totalDays,
    isha: totalDays,
    witr: totalDays,
    fasting: Math.max(0, years * 30 + months * 2), // Approximate Ramadan missed days
    dailyGoal: 1,
    lastUpdated: new Date().toISOString().split('T')[0],
  };
}

/**
 * Estimates the completion date based on total remaining prayers and daily pace
 */
export function estimateKazaCompletion(debt: KazaDebt): {
  totalPrayersRemaining: number;
  daysToComplete: number;
  estimatedCompletionDate: string;
  completionPercentage: number;
  initialTotal?: number;
} {
  const totalPrayersRemaining = debt.fajr + debt.dhuhr + debt.asr + debt.maghrib + debt.isha + debt.witr;
  
  // Total sets of 6 prayers remaining
  const maxSinglePrayer = Math.max(debt.fajr, debt.dhuhr, debt.asr, debt.maghrib, debt.isha, debt.witr);
  const dailyPace = Math.max(1, debt.dailyGoal);
  const daysToComplete = Math.ceil(maxSinglePrayer / dailyPace);

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + daysToComplete);

  const formattedDate = targetDate.toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return {
    totalPrayersRemaining,
    daysToComplete,
    estimatedCompletionDate: formattedDate,
    completionPercentage: 0,
  };
}
