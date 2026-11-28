import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Feather } from '@expo/vector-icons';
import {
  getPendingItemQuestions,
  Question,
  replyToQuestion,
} from '../services/CreateUserService';

type QuestionWithDraft = Question & { draftReply: string };

type ReplyQuestionsScreenProps = {
  /** Changes only when this tab is opened from a push notification. */
  notificationRefreshKey?: number;
};

export default function ReplyQuestionsScreen({
  notificationRefreshKey,
}: ReplyQuestionsScreenProps) {
  const [questions, setQuestions] = useState<QuestionWithDraft[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadQuestions = useCallback(async () => {
    setIsLoading(true);
    try {
      const pendingQuestions = await getPendingItemQuestions();
      setQuestions(
        pendingQuestions.map(question => ({
          ...question,
          draftReply: question.reply ?? '',
        })),
      );
    } catch (error) {
      console.error('Unable to load pending questions:', error);
      Alert.alert('Error', 'No se pudieron cargar las preguntas pendientes.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // On the initial mount this loads the tab. Later it runs again only when a
    // notification supplies a new refresh key.
    loadQuestions();
  }, [loadQuestions, notificationRefreshKey]);

  const updateDraft = (questionId: string | number, draftReply: string) => {
    setQuestions(current =>
      current.map(question =>
        question.id === questionId ? { ...question, draftReply } : question,
      ),
    );
  };

  const reply = async (question: QuestionWithDraft) => {
    const replyText = question.draftReply.trim();
    if (!replyText) {
      Alert.alert('Respuesta requerida', 'Escribe una respuesta antes de continuar.');
      return;
    }

    if (question.id === undefined || question.id === null) {
      Alert.alert('Error', 'No se encontró el identificador de esta pregunta.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await replyToQuestion(question.id, replyText);
      setQuestions(current =>
        current.map(currentQuestion =>
          currentQuestion.id === question.id
            ? {
                ...currentQuestion,
                reply: response.reply ?? replyText,
                replyDate: response.replyDate ?? new Date().toISOString(),
                sellerName: response.sellerName ?? currentQuestion.sellerName,
                draftReply: '',
              }
            : currentQuestion,
        ),
      );
    } catch (error) {
      console.error('Unable to reply to question:', error);
      Alert.alert('Error', 'No se pudo enviar la respuesta. Inténtalo nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>TU COMUNIDAD</Text>
          <Text style={styles.title}>Preguntas</Text>
          <Text style={styles.subtitle}>
            Responde a las personas interesadas en tus artículos.
          </Text>
        </View>
        {questions.length === 0 && !isLoading ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Feather name="message-circle" size={24} color="#55796A" />
            </View>
            <Text style={styles.emptyTitle}>Todo al día</Text>
            <Text style={styles.emptyText}>No tienes preguntas pendientes.</Text>
          </View>
        ) : (
          questions.map(question => {
            const hasReply = Boolean(question.reply);

            return (
              <View
                key={String(question.id ?? `${question.userID}-${question.userQuestionDate}-${question.userQuestion}`)}
                style={styles.card}
              >
                <Text style={styles.itemLabel}>ARTÍCULO</Text>
                <Text style={styles.itemDescription}>
                  {question.itemDescription ?? 'Artículo sin descripción'}
                </Text>
                <View style={styles.divider} />
                <View style={styles.questionHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {(question.userName || 'U').slice(0, 1).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.questionAuthor}>
                    <Text style={styles.userName}>{question.userName}</Text>
                    <Text style={styles.questionLabel}>Pregunta</Text>
                  </View>
                </View>
                <Text style={styles.userQuestion}>{question.userQuestion}</Text>

                {hasReply ? (
                  <View style={styles.replyContainer}>
                    <Text style={styles.replyLabel}>TU RESPUESTA</Text>
                    <Text style={styles.replyText}>{question.reply}</Text>
                  </View>
                ) : (
                  <View style={styles.replyRow}>
                    <TextInput
                      value={question.draftReply}
                      onChangeText={text =>
                        question.id !== undefined && updateDraft(question.id, text)
                      }
                      placeholder="Escribe tu respuesta"
                      placeholderTextColor="#8A9991"
                      multiline
                      style={styles.input}
                      editable={!isLoading}
                    />
                    <TouchableOpacity
                      onPress={() => reply(question)}
                      style={[styles.replyButton, isLoading && styles.replyButtonDisabled]}
                      disabled={isLoading}
                      accessibilityRole="button"
                    >
                      <Text style={styles.replyButtonText}>Responder</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {isLoading ? (
        <View style={styles.loadingOverlay} accessibilityLabel="Cargando">
          <ActivityIndicator size="large" color="#FF705E" />
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFEFA' },
  content: { flexGrow: 1, padding: 20, paddingBottom: 32 },
  heading: { marginBottom: 24, marginTop: 8 },
  eyebrow: { color: '#D65C4D', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: '#112A2A', fontFamily: 'serif', fontSize: 34, fontWeight: '700', marginTop: 6 },
  subtitle: { color: '#71807A', fontSize: 15, lineHeight: 22, marginTop: 8 },
  card: { backgroundColor: '#FFFFFF', borderColor: '#E1E9E3', borderRadius: 18, borderWidth: 1, marginBottom: 14, padding: 18 },
  itemLabel: { color: '#71807A', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  itemDescription: { color: '#112A2A', fontSize: 17, fontWeight: '700', lineHeight: 23, marginTop: 6 },
  divider: { backgroundColor: '#E7EEE9', height: 1, marginVertical: 16 },
  questionHeader: { alignItems: 'center', flexDirection: 'row' },
  avatar: { alignItems: 'center', backgroundColor: '#EAF8F1', borderRadius: 20, height: 40, justifyContent: 'center', width: 40 },
  avatarText: { color: '#315F4D', fontSize: 16, fontWeight: '700' },
  questionAuthor: { marginLeft: 10 },
  userName: { color: '#112A2A', fontSize: 14, fontWeight: '700' },
  questionLabel: { color: '#8A9991', fontSize: 12, marginTop: 3 },
  userQuestion: { color: '#344B42', fontSize: 16, lineHeight: 23, marginTop: 14 },
  replyContainer: { backgroundColor: '#EAF8F1', borderRadius: 12, marginTop: 16, padding: 14 },
  replyLabel: { color: '#55796A', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  replyText: { color: '#173B31', fontSize: 15, lineHeight: 22, marginTop: 6 },
  replyRow: { alignItems: 'flex-end', flexDirection: 'row', marginTop: 18 },
  input: { backgroundColor: '#F8FAF8', borderColor: '#D8E1DB', borderRadius: 12, borderWidth: 1, color: '#112A2A', flex: 1, maxHeight: 100, minHeight: 48, paddingHorizontal: 12, paddingVertical: 11 },
  replyButton: { alignSelf: 'stretch', backgroundColor: '#FF705E', borderRadius: 12, justifyContent: 'center', marginLeft: 8, paddingHorizontal: 15 },
  replyButtonDisabled: { opacity: 0.6 },
  replyButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  emptyState: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E1E9E3', borderRadius: 18, borderWidth: 1, padding: 28 },
  emptyIcon: { alignItems: 'center', backgroundColor: '#EAF8F1', borderRadius: 26, height: 52, justifyContent: 'center', width: 52 },
  emptyTitle: { color: '#112A2A', fontSize: 17, fontWeight: '700', marginTop: 14 },
  emptyText: { color: '#71807A', fontSize: 14, marginTop: 6, textAlign: 'center' },
  loadingOverlay: { alignItems: 'center', backgroundColor: 'rgba(255, 254, 250, 0.75)', bottom: 0, justifyContent: 'center', left: 0, position: 'absolute', right: 0, top: 0 },
});
