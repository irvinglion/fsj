export type ServiceDay = {
  date: string; // YYYY-MM-DD
  osp: string;
  ose: string;
};

// Rotacao de OSE (de cima para baixo, conforme planilha).
const oseRotation: string[] = [
  'CT (IM) JOSE NIAS',
  'CT (AFN) DUQUE',
  'CT (AFN) GIZELLE REBOUCAS',
  'CT (AFN) M. ANDRADE',
  'CT (AFN) XANCHAO',
  'CT (AFN) GIANDRO',
  'CT (AFN) DOUGLAS',
  'CT (AFN) ROSARIO',
  'CT (AFN) CATIBE',
  'CT (FN) MOMBRINE',
  'CT (IM) MARTINS',
  'CT (IM) THAIS MELO',
  'CT (AN) OLIVA',
  'CT (AFN) HUDSON',
  'CT (AFN) LOURENCO',
  'CT (FN) FRASSON',
  'CT (AFN) CONCEICAO',
  'CT (AFN) ALENCAR',
  'CT (T) JUNIOR',
  'CT (T) JULIANA VALLADARES',
  'CT (T) PRISCILA CASTRO',
  'CT (T) EVELYNE',
  'CT (RM2-T) TIMOTEO',
  'CT (RM2-T) NATALIA BRITO',
  'CT (RM2-S) JULIA BERTOLDI',
  'CT (RM2-S) NATHALIA CRUZ',
  'CT (RM2-S) JULIANA GAFURI',
  'CT (AFN) VIEIRA',
  '1TEN (RM2-CD) ANA CARLA',
  '1TEN (RM2-T) YASMIN',
  '1TEN (RM2-T) BRUNA LINGER',
  '1TEN (RM2-T) CHRISTIANO',
  '1TEN (RM2-T) JULILYANE',
  '1TEN (IM) DIENYFER',
  '1TEN (T) AVILA',
  '1TEN (RM2-T) MONIQUE FREITAS',
  '1TEN (RM2-T) LUANA OLIVEIRA',
  '1TEN (RM EN) CLARISSA SENNA',
  '1TEN (RM2-EN) MARIANA ROCHA',
  '1TEN (FN) TORRENTES',
  '1TEN (IM) ALANDRA',
  '1TEN (AFN) RENATO',
  '1TEN (RM2-T) RAQUEL CASTRIOLA',
  '1TEN (RM2-S) THAINARA',
  '1TEN (RM2-T) LISBOA',
  '1TEN (FN) CHIARINI',
  '1TEN (MD) VANESSA NUNES',
  '1TEN (FN) MANTUANO',
  '1TEN (FN) CANZI',
  '2TEN (AFN) L. SANTOS',
  '2TEN (AA) CAMILLA',
  '2TEN (RM2-T) AMANDA',
  '2TEN (RM2-T) THAIS GONCALVES',
  '2T (RM2-EN) LEOCADIO',
  '2T (RM2-T) TATIANA MOURA',
  '2T (RM2-T) LILIA',
  '2T (RM2-EN) JESSICA VENTURA',
  '2T (RM2-EN) HERBAS',
  '2T (RM2-EN) LEÃO',
];

const oseWeekendStart = '2TEN (RM2-T) THAIS GONCALVES';
const oseWeekendAlreadyServed: string[] = [
  '2T (RM2-EN) LEÃO',
  '2T (RM2-EN) HERBAS',
  '2T (RM2-EN) JESSICA VENTURA',
  '2T (RM2-T) LILIA',
  '2T (RM2-T) TATIANA MOURA',
  '2T (RM2-EN) LEOCADIO',
];

export const oseWeekdayRotation: string[] = [...oseRotation];

function buildWeekendRotation(rotation: string[], startName: string) {
  const reversed = [...rotation].reverse();
  const startIndex = reversed.findIndex(
    (name) => normalizeText(name) === normalizeText(startName),
  );

  if (startIndex < 0) {
    return reversed;
  }

  return [...reversed.slice(startIndex), ...reversed.slice(0, startIndex)];
}

const oseWeekendServiceRotation: string[] = buildWeekendRotation(oseRotation, oseWeekendStart);

function buildWeekendDisplayRotation(rotation: string[], alreadyServed: string[]) {
  const servedSet = new Set(alreadyServed.map((name) => normalizeText(name)));
  const servedInOrder = alreadyServed.filter((name) =>
    rotation.some((item) => normalizeText(item) === normalizeText(name)),
  );
  const remaining = rotation.filter((name) => !servedSet.has(normalizeText(name)));
  return [...servedInOrder, ...remaining];
}

export const oseWeekendRotation: string[] = buildWeekendDisplayRotation(
  oseWeekendServiceRotation,
  oseWeekendAlreadyServed,
);

const oseToday = '1TEN (RM2-EN) MARIANA ROCHA';
const generatedDays = 90;

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(base: Date, amount: number) {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + amount);
  return copy;
}

function normalizeText(value: string) {
  return value.trim().toUpperCase();
}

function isWeekday(date: Date) {
  const day = date.getDay();
  return day >= 1 && day <= 5;
}

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function isSaturday(date: Date) {
  return date.getDay() === 6;
}

function getNextSaturday(baseDate: Date) {
  const date = startOfDay(baseDate);
  while (!isSaturday(date)) {
    date.setDate(date.getDate() + 1);
  }
  return date;
}

function buildRotationSchedule(startDate: Date): ServiceDay[] {
  const weekdayTodayIndex = oseWeekdayRotation.findIndex(
    (name) => normalizeText(name) === normalizeText(oseToday),
  );
  const safeWeekdayStartIndex = weekdayTodayIndex >= 0 ? weekdayTodayIndex : 0;
  const nextSaturday = getNextSaturday(startDate);
  const schedule: ServiceDay[] = [];
  let date = startOfDay(startDate);
  let weekdayIndex = safeWeekdayStartIndex;
  let weekendIndex = 0;

  while (schedule.length < generatedDays) {
    if (isWeekday(date)) {
      schedule.push({
        date: toIsoDate(date),
        osp: 'Nao informado',
        ose: oseWeekdayRotation[weekdayIndex % oseWeekdayRotation.length],
      });
      weekdayIndex += 1;
    } else if (startOfDay(date).getTime() >= nextSaturday.getTime()) {
      schedule.push({
        date: toIsoDate(date),
        osp: 'Nao informado',
        ose: oseWeekendServiceRotation[weekendIndex % oseWeekendServiceRotation.length],
      });
      weekendIndex += 1;
    }

    date = addDays(date, 1);
  }

  return schedule;
}

export const schedule: ServiceDay[] = buildRotationSchedule(new Date());
