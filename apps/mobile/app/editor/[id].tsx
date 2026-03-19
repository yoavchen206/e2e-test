import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { SectionKey, ResumeSections } from '@resumeapp/shared-types';
import { resumesApi } from '../../lib/api-client';
import { useResumeStore } from '../../stores/resumeStore';
import { useAutoSave } from '../../hooks/useAutoSave';
import {
  SectionAccordion,
  ContactSection,
  SummarySection,
  ExperienceSection,
  EducationSection,
  SkillsSection,
  ProjectsSection,
} from '../../components/resume';
import { AIChatPanel } from '../../components/ai';
import { ExportSheet } from '../../components/export';
import { SaveIndicator, LoadingSpinner } from '../../components/ui';
import { Colors, Radius, Spacing, Typography } from '../../constants/theme';

const SECTION_ICONS: Record<SectionKey, keyof typeof Ionicons.glyphMap> = {
  contact:    'person-outline',
  summary:    'document-text-outline',
  experience: 'briefcase-outline',
  education:  'school-outline',
  skills:     'code-slash-outline',
  projects:   'rocket-outline',
};

const SECTION_TITLES: Record<SectionKey, string> = {
  contact:    'Contact Info',
  summary:    'Summary',
  experience: 'Work Experience',
  education:  'Education',
  skills:     'Skills',
  projects:   'Projects',
};

export default function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { activeResume, setActiveResume, clearActiveResume, updateSection, saveStatus } =
    useResumeStore();

  const [showAI, setShowAI] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [aiSectionContext, setAiSectionContext] = useState<SectionKey>('summary');
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  const { data: resume, isLoading } = useQuery({
    queryKey: ['resume', id],
    queryFn: () => resumesApi.get(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (resume) {
      setActiveResume(resume);
    }
    return () => clearActiveResume();
  }, [resume, setActiveResume, clearActiveResume]);

  // Autosave hook
  useAutoSave({ resumeId: id!, enabled: !!id && !!activeResume });

  const handleSectionChange = useCallback(
    <K extends SectionKey>(key: K, content: ResumeSections[K]) => {
      updateSection(key, content);
    },
    [updateSection],
  );

  const handleOpenAI = (sectionKey: SectionKey) => {
    setAiSectionContext(sectionKey);
    setShowAI(true);
  };

  const handleInsertText = useCallback(
    (_text: string) => {
      // In a real implementation, text would be inserted into
      // the focused field of the active section
      setShowAI(false);
    },
    [],
  );

  if (isLoading || !activeResume) {
    return <LoadingSpinner fullScreen />;
  }

  const sectionOrder = activeResume.sectionOrder;
  const sections = activeResume.sections;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaView style={styles.safe}>
        {/* Top nav bar */}
        <View style={styles.navbar}>
          <TouchableOpacity
            onPress={() => {
              router.back();
              queryClient.invalidateQueries({ queryKey: ['resumes'] });
            }}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.text.primary} />
          </TouchableOpacity>

          <View style={styles.navCenter}>
            <Text style={styles.navTitle} numberOfLines={1}>{activeResume.name}</Text>
            <SaveIndicator status={saveStatus} />
          </View>

          <View style={styles.navActions}>
            <TouchableOpacity
              style={styles.navIconBtn}
              onPress={() => setShowExport(true)}
            >
              <Ionicons name="share-outline" size={22} color={Colors.text.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tab bar: Edit / Preview */}
        <View style={styles.tabBar}>
          {(['edit', 'preview'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'edit' ? 'Edit' : 'Preview'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'edit' ? (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {sectionOrder.map((key) => (
              <SectionAccordion
                key={key}
                title={SECTION_TITLES[key]}
                icon={SECTION_ICONS[key]}
                isComplete={isSectionComplete(key, sections)}
                defaultExpanded={key === 'contact'}
              >
                <View style={styles.sectionContent}>
                  {/* Section-specific form */}
                  {key === 'contact' && (
                    <ContactSection
                      value={sections.contact}
                      onChange={(c) => handleSectionChange('contact', c)}
                    />
                  )}
                  {key === 'summary' && (
                    <SummarySection
                      value={sections.summary}
                      onChange={(c) => handleSectionChange('summary', c)}
                    />
                  )}
                  {key === 'experience' && (
                    <ExperienceSection
                      value={sections.experience}
                      onChange={(c) => handleSectionChange('experience', c)}
                    />
                  )}
                  {key === 'education' && (
                    <EducationSection
                      value={sections.education}
                      onChange={(c) => handleSectionChange('education', c)}
                    />
                  )}
                  {key === 'skills' && (
                    <SkillsSection
                      value={sections.skills}
                      onChange={(c) => handleSectionChange('skills', c)}
                    />
                  )}
                  {key === 'projects' && (
                    <ProjectsSection
                      value={sections.projects}
                      onChange={(c) => handleSectionChange('projects', c)}
                    />
                  )}

                  {/* AI assist button */}
                  <TouchableOpacity
                    style={styles.aiBtn}
                    onPress={() => handleOpenAI(key)}
                  >
                    <Ionicons name="sparkles" size={16} color={Colors.primary[600]} />
                    <Text style={styles.aiBtnText}>AI Suggestions</Text>
                  </TouchableOpacity>
                </View>
              </SectionAccordion>
            ))}

            <View style={{ height: 120 }} />
          </ScrollView>
        ) : (
          <View style={styles.preview}>
            <View style={styles.previewPlaceholder}>
              <Ionicons name="eye-outline" size={40} color={Colors.text.tertiary} />
              <Text style={styles.previewText}>Live preview</Text>
              <Text style={styles.previewSubtext}>
                Export as PDF to see the full-fidelity template render
              </Text>
            </View>
          </View>
        )}

        {/* AI Chat Panel */}
        {showAI && (
          <AIChatPanel
            resumeId={activeResume.id}
            sectionContext={aiSectionContext}
            onClose={() => setShowAI(false)}
            onInsertText={handleInsertText}
          />
        )}

        {/* Export Sheet */}
        {showExport && (
          <ExportSheet
            resumeId={activeResume.id}
            resumeName={activeResume.name}
            onClose={() => setShowExport(false)}
          />
        )}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

function isSectionComplete(key: SectionKey, sections: ResumeSections): boolean {
  switch (key) {
    case 'contact':
      return !!(sections.contact.fullName && sections.contact.email);
    case 'summary':
      return !!sections.summary.text && sections.summary.text.length > 20;
    case 'experience':
      return sections.experience.entries.length > 0;
    case 'education':
      return sections.education.entries.length > 0;
    case 'skills':
      return sections.skills.tags.length >= 3;
    case 'projects':
      return sections.projects.entries.length > 0;
    default:
      return false;
  }
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, backgroundColor: Colors.surface.secondary },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface.DEFAULT,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
    gap: Spacing.md,
  },
  navCenter: {
    flex: 1,
    alignItems: 'center',
  },
  navTitle: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.base,
    color: Colors.text.primary,
    marginBottom: 1,
  },
  navActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  navIconBtn: {
    width: 36, height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface.tertiary,
    alignItems: 'center', justifyContent: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface.DEFAULT,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.DEFAULT,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.primary[600],
  },
  tabText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
  },
  tabTextActive: {
    color: Colors.primary[600],
    fontFamily: Typography.fontFamily.semiBold,
  },
  scroll:       { flex: 1 },
  scrollContent: { padding: Spacing.md },
  sectionContent: { paddingTop: Spacing.sm },
  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    alignSelf: 'flex-end',
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary[50],
    borderWidth: 1,
    borderColor: Colors.primary[200],
  },
  aiBtnText: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.primary[600],
  },
  preview: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing['2xl'],
  },
  previewPlaceholder: {
    alignItems: 'center',
  },
  previewText: {
    fontFamily: Typography.fontFamily.semiBold,
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    marginTop: Spacing.base,
  },
  previewSubtext: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    textAlign: 'center',
    marginTop: Spacing.sm,
    lineHeight: 20,
  },
});

