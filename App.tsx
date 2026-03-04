import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  oseWeekdayRotation,
  oseWeekendRotation,
  schedule,
  type ServiceDay,
} from './src/data/schedule';

const weekDays = [
  'Domingo',
  'Segunda-feira',
  'Terca-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sabado',
];

function parseDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`);
}

function isWeekdayDate(isoDate: string) {
  const day = parseDate(isoDate).getDay();
  return day >= 1 && day <= 5;
}

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function formatDateBr(isoDate: string) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

function daysFromToday(isoDate: string) {
  const target = parseDate(isoDate).getTime();
  const today = parseDate(getTodayIso()).getTime();
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

function normalizeText(value: string) {
  return value.trim().toUpperCase();
}

function displayOfficerName(value: string) {
  return value
    .replaceAll('LEÇŸO', 'LEÃO')
    .replaceAll('LEÃƒO', 'LEÃO');
}

export default function App() {
  const [userName, setUserName] = useState('Tenente Avila');
  const [showOseLists, setShowOseLists] = useState(false);
  const todayIso = getTodayIso();

  const todayService = useMemo(() => {
    return schedule.find((item) => item.date === todayIso);
  }, [todayIso]);

  const userServices = useMemo(() => {
    const search = userName.trim().toLowerCase();

    if (!search) {
      return [] as Array<ServiceDay & { role: 'OSP' | 'OSE'; daysLeft: number; weekDay: string }>;
    }

    return schedule
      .flatMap((item) => {
        const matches: Array<ServiceDay & { role: 'OSP' | 'OSE'; daysLeft: number; weekDay: string }> = [];

        if (item.osp.toLowerCase().includes(search)) {
          matches.push({
            ...item,
            role: 'OSP',
            daysLeft: daysFromToday(item.date),
            weekDay: weekDays[parseDate(item.date).getDay()],
          });
        }

        if (item.ose.toLowerCase().includes(search)) {
          matches.push({
            ...item,
            role: 'OSE',
            daysLeft: daysFromToday(item.date),
            weekDay: weekDays[parseDate(item.date).getDay()],
          });
        }

        return matches;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [userName]);

  const nextWeekdayService = useMemo(() => {
    const todayTime = parseDate(todayIso).getTime();
    return schedule.find((item) => parseDate(item.date).getTime() > todayTime && isWeekdayDate(item.date));
  }, [todayIso]);

  const nextWeekendService = useMemo(() => {
    const todayTime = parseDate(todayIso).getTime();
    return schedule.find((item) => parseDate(item.date).getTime() > todayTime && !isWeekdayDate(item.date));
  }, [todayIso]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Escala de Servico - FSJ</Text>
        <Text style={styles.subtitle}>Acompanhamento OSP e OSE</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Servico do dia ({formatDateBr(todayIso)})</Text>
          {todayService ? (
            <>
              <Text style={styles.cardText}>OSP: {todayService.osp}</Text>
              <Text style={styles.cardText}>OSE: {displayOfficerName(todayService.ose)}</Text>
            </>
          ) : (
            <Text style={styles.cardText}>Sem escala cadastrada para hoje.</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Consulta do militar</Text>
          <TextInput
            value={userName}
            onChangeText={setUserName}
            placeholder="Digite nome ou parte do nome"
            placeholderTextColor="#7a8a99"
            style={styles.input}
          />
          <Text style={styles.counter}>Total de servicos na escala: {userServices.length}</Text>

          {userServices.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum servico encontrado para este nome.</Text>
          ) : (
            userServices.map((service) => {
              const whenText =
                service.daysLeft === 0
                  ? 'Hoje'
                  : service.daysLeft > 0
                    ? `Em ${service.daysLeft} dia(s)`
                    : `${Math.abs(service.daysLeft)} dia(s) atras`;

              return (
                <View key={`${service.date}-${service.role}`} style={styles.serviceRow}>
                  <Text style={styles.rowTitle}>{formatDateBr(service.date)} - {service.weekDay}</Text>
                  <Text style={styles.rowText}>Funcao: {service.role}</Text>
                  {service.role === 'OSE' ? (
                    <Text style={styles.rowText}>
                      Tipo: {isWeekdayDate(service.date) ? 'Dia util' : 'Fim de semana'}
                    </Text>
                  ) : null}
                  <Text style={styles.rowText}>{whenText}</Text>
                </View>
              );
            })
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Lista completa de OSE</Text>
          <Pressable style={styles.toggleButton} onPress={() => setShowOseLists((prev) => !prev)}>
            <Text style={styles.toggleButtonText}>
              {showOseLists ? 'Ocultar listas de OSE' : 'Ver listas de OSE'}
            </Text>
          </Pressable>

          {showOseLists ? (
            <View style={styles.listContainer}>
              <Text style={styles.sectionTitle}>Dias uteis (segunda a sexta)</Text>
              {oseWeekdayRotation.map((name, index) => {
                const isOnDutyToday =
                  todayService && normalizeText(todayService.ose) === normalizeText(name);
                const isNextOnDuty =
                  nextWeekdayService && normalizeText(nextWeekdayService.ose) === normalizeText(name);

                return (
                  <View
                    key={`weekday-${name}-${index}`}
                    style={[
                      styles.listRowContainer,
                      isOnDutyToday && styles.listRowContainerHighlight,
                      isNextOnDuty && styles.listRowContainerNextHighlight,
                    ]}
                  >
                    <Text
                      style={[
                        styles.listRow,
                        isOnDutyToday && styles.listRowHighlight,
                        isNextOnDuty && styles.listRowNextHighlight,
                      ]}
                    >
                      {index + 1}. {displayOfficerName(name)}
                    </Text>
                    {isOnDutyToday ? (
                      <Text style={styles.todayBadge}>EM SERVICO HOJE</Text>
                    ) : null}
                    {isNextOnDuty ? (
                      <Text style={styles.nextBadge}>PROXIMO DIA UTIL</Text>
                    ) : null}
                  </View>
                );
              })}

              <Text style={styles.sectionTitle}>Fim de semana (baixo para cima)</Text>
              {oseWeekendRotation.map((name, index) => {
                const isOnDutyToday =
                  todayService && normalizeText(todayService.ose) === normalizeText(name);
                const isNextOnDuty =
                  nextWeekendService && normalizeText(nextWeekendService.ose) === normalizeText(name);

                return (
                  <View
                    key={`weekend-${name}-${index}`}
                    style={[
                      styles.listRowContainer,
                      isOnDutyToday && styles.listRowContainerHighlight,
                      isNextOnDuty && styles.listRowContainerNextHighlight,
                    ]}
                  >
                    <Text
                      style={[
                        styles.listRow,
                        isOnDutyToday && styles.listRowHighlight,
                        isNextOnDuty && styles.listRowNextHighlight,
                      ]}
                    >
                      {index + 1}. {displayOfficerName(name)}
                    </Text>
                    {isOnDutyToday ? (
                      <Text style={styles.todayBadge}>EM SERVICO HOJE</Text>
                    ) : null}
                    {isNextOnDuty ? (
                      <Text style={styles.nextBadge}>PROXIMO FIM DE SEMANA</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0c1a2b',
  },
  container: {
    padding: 16,
    gap: 12,
  },
  title: {
    color: '#e8f1f8',
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    color: '#adc6dd',
    fontSize: 14,
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#13263d',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#223f60',
    gap: 8,
  },
  cardTitle: {
    color: '#f6fbff',
    fontSize: 17,
    fontWeight: '700',
  },
  cardText: {
    color: '#d3e3f1',
    fontSize: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#3a5f86',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#ffffff',
    backgroundColor: '#0f2032',
  },
  counter: {
    color: '#9dc0dc',
    fontSize: 13,
  },
  emptyText: {
    color: '#f2c189',
    fontSize: 14,
  },
  serviceRow: {
    backgroundColor: '#0e1e30',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#244365',
    gap: 2,
  },
  rowTitle: {
    color: '#e5f0fa',
    fontSize: 14,
    fontWeight: '600',
  },
  rowText: {
    color: '#bed2e5',
    fontSize: 13,
  },
  toggleButton: {
    backgroundColor: '#214567',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#3b6f9d',
  },
  toggleButtonText: {
    color: '#e8f1f8',
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    gap: 4,
  },
  sectionTitle: {
    color: '#f6fbff',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 2,
  },
  listRow: {
    color: '#d3e3f1',
    fontSize: 13,
  },
  listRowContainer: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#203d5a',
    backgroundColor: '#0e1e30',
    gap: 2,
  },
  listRowContainerHighlight: {
    borderColor: '#f4c161',
    backgroundColor: '#2f2614',
  },
  listRowContainerNextHighlight: {
    borderColor: '#64d0d8',
    backgroundColor: '#123038',
  },
  listRowHighlight: {
    color: '#ffe6a8',
    fontWeight: '700',
  },
  listRowNextHighlight: {
    color: '#baf6ff',
    fontWeight: '700',
  },
  todayBadge: {
    color: '#ffd37a',
    fontSize: 11,
    fontWeight: '700',
  },
  nextBadge: {
    color: '#8ceef8',
    fontSize: 11,
    fontWeight: '700',
  },
});
