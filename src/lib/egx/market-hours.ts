/**
 * Regular EGX trading session, used by the "Is the EGX open now?" figure.
 *
 * Source: EGX market information published by brokers (e.g. EFG Hermes): trading days Sunday–Thursday,
 * continuous trading 10:00–14:15 then a closing auction until 14:30, Cairo time.
 * Not modelled: public holidays, shorter Ramadan hours and one-off changes. The figure says so.
 */

export const EGX_TIME_ZONE = 'Africa/Cairo';

/** 0 = Sunday … 6 = Saturday */
export const EGX_TRADING_DAYS: readonly number[] = [0, 1, 2, 3, 4];
/** Minutes after midnight, Cairo time. */
export const EGX_OPEN = 10 * 60;
export const EGX_CLOSE = 14 * 60 + 30;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface CairoClock {
  weekday: number;
  /** Minutes after midnight. */
  minutes: number;
  hour: number;
  minute: number;
}

/** The weekday and time of day in Cairo for an instant (handles Egypt's summer time through Intl). */
export function cairoClock(date: Date): CairoClock {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: EGX_TIME_ZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const hour = Number(get('hour')) % 24;
  const minute = Number(get('minute'));
  return { weekday: WEEKDAYS.indexOf(get('weekday')), hour, minute, minutes: hour * 60 + minute };
}

export interface SessionStatus {
  open: boolean;
  /** Whole minutes until the market next opens (when closed) or closes (when open). */
  minutesUntilChange: number;
  clock: CairoClock;
}

export function sessionStatus(date: Date): SessionStatus {
  const clock = cairoClock(date);
  const isTradingDay = (d: number) => EGX_TRADING_DAYS.includes(((d % 7) + 7) % 7);

  if (isTradingDay(clock.weekday) && clock.minutes >= EGX_OPEN && clock.minutes < EGX_CLOSE) {
    return { open: true, minutesUntilChange: EGX_CLOSE - clock.minutes, clock };
  }

  // Closed: walk forward day by day to the next opening.
  let minutes = 0;
  if (isTradingDay(clock.weekday) && clock.minutes < EGX_OPEN) {
    minutes = EGX_OPEN - clock.minutes;
  } else {
    minutes = 24 * 60 - clock.minutes;
    let day = clock.weekday + 1;
    while (!isTradingDay(day)) {
      minutes += 24 * 60;
      day += 1;
    }
    minutes += EGX_OPEN;
  }
  return { open: false, minutesUntilChange: minutes, clock };
}
