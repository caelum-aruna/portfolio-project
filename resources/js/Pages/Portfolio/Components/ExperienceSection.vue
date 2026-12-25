<script setup>
import { computed, ref } from 'vue';
import { Award, Briefcase, GraduationCap, Milestone } from 'lucide-vue-next';
import ProgressTimeline from './Timeline/ProgressTimeline.vue';

const props = defineProps({
    experiences: {
        type: Array,
        required: true,
    },
});

const tabs = [
    {
        id: 'experience',
        label: 'Experience',
        icon: Briefcase,
        emptyText: 'No work experience entries yet.',
    },
    {
        id: 'education',
        label: 'Education',
        icon: GraduationCap,
        emptyText: 'No education entries yet.',
    },
    {
        id: 'certification',
        label: 'Certification',
        icon: Award,
        emptyText: 'No certifications added yet.',
    },
];

const activeTab = ref('experience');

const activeTabConfig = computed(
    () => tabs.find((tab) => tab.id === activeTab.value) ?? tabs[0],
);

const filteredItems = computed(() => {
    if (activeTab.value === 'education') {
        return props.experiences.filter((item) => item.type === 'education');
    }
    if (activeTab.value === 'certification') {
        return props.experiences.filter((item) => item.type === 'certification');
    }
    return props.experiences.filter(
        (item) => item.type !== 'education' && item.type !== 'certification',
    );
});
</script>

<template>
    <section id="experience" class="py-24 relative bg-transparent">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <!-- Section Header -->
            <div class="text-center max-w-3xl mx-auto space-y-3 mb-10">
                <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-mono font-semibold uppercase tracking-wider">
                    <Milestone class="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Career &amp; Journey</span>
                </div>
                <h2 class="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                    Experience &amp; Education
                </h2>
                <p class="font-sans text-base sm:text-lg text-zinc-600 dark:text-zinc-400">
                    A chronicle of roles, academic milestones, and certifications along my engineering path.
                </p>
            </div>

            <!-- Filter Tabs -->
            <div class="flex justify-center mb-12">
                <div
                    role="tablist"
                    aria-label="Filter journey by category"
                    class="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800"
                >
                    <button
                        v-for="tab in tabs"
                        :key="tab.id"
                        type="button"
                        role="tab"
                        :aria-selected="activeTab === tab.id"
                        @click="activeTab = tab.id"
                        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold font-sans transition-all duration-200"
                        :class="activeTab === tab.id
                            ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70'"
                    >
                        <component :is="tab.icon" class="w-4 h-4" />
                        <span>{{ tab.label }}</span>
                    </button>
                </div>
            </div>

            <!-- Vertical Progress Timeline -->
            <ProgressTimeline
                :key="activeTab"
                :items="filteredItems"
                :empty-text="activeTabConfig.emptyText"
            />
        </div>
    </section>
</template>
