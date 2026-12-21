import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { listQuestions, answerQuestion } from "../api/questions";
import QuestionCard, { type Question } from "../components/QuestionCard";

export default function QuestionsScreen() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQuestions = useCallback(async () => {
    try {
      const data: Question[] = await listQuestions();
      setQuestions(data.filter((q) => !q.answered));
    } catch {
      // silently handle for now
    }
  }, []);

  useEffect(() => {
    (async () => {
      await fetchQuestions();
      setLoading(false);
    })();
  }, [fetchQuestions]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchQuestions();
    setRefreshing(false);
  }, [fetchQuestions]);

  const handleAnswer = useCallback(
    async (id: string, answer: string) => {
      try {
        await answerQuestion(id, answer);
        setQuestions((prev) => prev.filter((q) => q.id !== id));
      } catch {
        // silently handle for now
      }
    },
    [],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" testID="loading-spinner" />
      </View>
    );
  }

  return (
    <FlatList
      data={questions}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <QuestionCard question={item} onAnswer={handleAnswer} />
      )}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      contentContainerStyle={
        questions.length === 0 ? styles.emptyContainer : styles.list
      }
      ListEmptyComponent={
        <Text style={styles.emptyText}>No pending questions</Text>
      }
      testID="questions-list"
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
});
