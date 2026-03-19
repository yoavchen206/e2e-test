import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { useAIChat } from '../../hooks/useAIChat';
import type { ChatMessage } from '../../stores/aiChatStore';
import type { SectionKey } from '@resumeapp/shared-types';
import { Colors, Spacing, Radius, Typography } from '../../constants/theme';

const QUICK_PROMPTS = [
  'Make this more impactful',
  'Fix grammar and tone',
  'Add quantified results',
  'Tailor for tech roles',
  'Shorten this section',
];

interface AIChatPanelProps {
  resumeId: string;
  sectionContext: SectionKey;
  onClose: () => void;
  onInsertText: (text: string) => void;
}

export function AIChatPanel({
  resumeId,
  sectionContext,
  onClose,
  onInsertText,
}: AIChatPanelProps) {
  const { messages, isStreaming, rateLimitError, sendMessage, cancelStream, submitRating } =
    useAIChat(resumeId);

  const [inputText, setInputText] = useState('');
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = ['50%', '85%'];

  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || isStreaming) return;
    setInputText('');
    sendMessage(text, sectionContext);
  }, [inputText, isStreaming, sectionContext, sendMessage]);

  const handleQuickPrompt = useCallback(
    (prompt: string) => {
      if (!isStreaming) sendMessage(prompt, sectionContext);
    },
    [isStreaming, sectionContext, sendMessage],
  );

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        {!isUser && (
          <View style={styles.aiIcon}>
            <Ionicons name="sparkles" size={14} color={Colors.primary[600]} />
          </View>
        )}
        <View style={styles.bubbleContent}>
          <Text
            style={[styles.bubbleText, isUser ? styles.userText : styles.aiText]}
          >
            {item.content}
            {item.status === 'streaming' && (
              <Text style={styles.cursor}>▋</Text>
            )}
          </Text>

          {item.status === 'error' && (
            <Text style={styles.errorMsg}>⚠ Something went wrong. Please try again.</Text>
          )}

          {!isUser && item.status === 'done' && item.content.length > 0 && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => onInsertText(item.content)}
              >
                <Ionicons name="arrow-down-circle" size={16} color={Colors.primary[600]} />
                <Text style={styles.actionText}>Use this</Text>
              </TouchableOpacity>

              <View style={styles.ratingRow}>
                <TouchableOpacity
                  style={[styles.rateBtn, item.rating === 1 && styles.rateBtnActive]}
                  onPress={() =>
                    item.responseId && submitRating(item.id, item.responseId, 1)
                  }
                >
                  <Ionicons
                    name="thumbs-up"
                    size={14}
                    color={item.rating === 1 ? Colors.success.DEFAULT : Colors.text.tertiary}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.rateBtn, item.rating === -1 && styles.rateBtnActive]}
                  onPress={() =>
                    item.responseId && submitRating(item.id, item.responseId, -1)
                  }
                >
                  <Ionicons
                    name="thumbs-down"
                    size={14}
                    color={item.rating === -1 ? Colors.error.DEFAULT : Colors.text.tertiary}
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      onClose={onClose}
      enablePanDownToClose
      handleIndicatorStyle={styles.handle}
      backgroundStyle={styles.sheetBg}
    >
      <BottomSheetView style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="sparkles" size={20} color={Colors.primary[600]} />
          <Text style={styles.headerTitle}>AI Writing Assistant</Text>
        </View>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={22} color={Colors.text.secondary} />
        </TouchableOpacity>
      </BottomSheetView>

      {rateLimitError && (
        <View style={styles.rateLimitBanner}>
          <Ionicons name="warning" size={16} color={Colors.warning.DEFAULT} />
          <Text style={styles.rateLimitText}>
            You've reached your hourly AI limit. Upgrade to Pro for unlimited access.
          </Text>
        </View>
      )}

      {messages.length === 0 && (
        <View style={styles.quickPrompts}>
          <Text style={styles.quickPromptsTitle}>Quick prompts</Text>
          <View style={styles.chips}>
            {QUICK_PROMPTS.map((p) => (
              <TouchableOpacity
                key={p}
                style={styles.chip}
                onPress={() => handleQuickPrompt(p)}
              >
                <Text style={styles.chipText}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <BottomSheetScrollView
        contentContainerStyle={styles.messageList}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((msg) => (
          <React.Fragment key={msg.id}>{renderMessage({ item: msg })}</React.Fragment>
        ))}
        {isStreaming && messages[messages.length - 1]?.status !== 'streaming' && (
          <View style={styles.typingIndicator}>
            <ActivityIndicator size="small" color={Colors.primary[600]} />
            <Text style={styles.typingText}>AI is thinking…</Text>
          </View>
        )}
      </BottomSheetScrollView>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask AI to improve your resume..."
            placeholderTextColor={Colors.text.tertiary}
            multiline
            maxLength={1000}
            editable={!isStreaming && !rateLimitError}
          />
          {isStreaming ? (
            <TouchableOpacity style={styles.sendBtn} onPress={cancelStream}>
              <Ionicons name="stop-circle" size={22} color={Colors.error.DEFAULT} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
              onPress={handleSend}
              disabled={!inputText.trim() || rateLimitError}
            >
              <Ionicons name="send" size={20} color={Colors.text.inverse} />
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBg: { backgroundColor: Colors.surface.DEFAULT },
  handle: { backgroundColor: Colors.border.strong, width: 36 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerTitle: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
  },
  rateLimitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warning.light,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  rateLimitText: {
    flex: 1,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    fontFamily: Typography.fontFamily.regular,
  },
  quickPrompts: {
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  quickPromptsTitle: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    backgroundColor: Colors.primary[50],
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderWidth: 1,
    borderColor: Colors.primary[200],
  },
  chipText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.primary[700],
  },
  messageList: {
    padding: Spacing.base,
    gap: Spacing.md,
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  userBubble: {
    backgroundColor: Colors.primary[600],
    alignSelf: 'flex-end',
  },
  aiBubble: {
    backgroundColor: Colors.surface.secondary,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
  },
  aiIcon: {
    marginBottom: 6,
  },
  bubbleContent: {},
  bubbleText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    lineHeight: 22,
  },
  userText: { color: Colors.text.inverse },
  aiText:   { color: Colors.text.primary },
  cursor:   { color: Colors.primary[500] },
  errorMsg: {
    fontSize: Typography.fontSize.xs,
    color: Colors.error.DEFAULT,
    marginTop: Spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.DEFAULT,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.primary[600],
  },
  ratingRow: { flexDirection: 'row', gap: Spacing.sm },
  rateBtn: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateBtnActive: {
    backgroundColor: Colors.primary[50],
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  typingText: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.border.DEFAULT,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border.DEFAULT,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    maxHeight: 100,
    backgroundColor: Colors.surface.secondary,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: Colors.border.strong,
  },
});
