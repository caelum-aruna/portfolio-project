<script setup>
import { computed } from 'vue';
import { Building2, Calendar } from 'lucide-vue-next';

const props = defineProps({
    item: { type: Object, required: true },
    isActive: { type: Boolean, default: false },
});

const badgeText = computed(() => {
    const labels = {
        education: 'Academic Milestone',
        certification: 'Certification',
        organization: 'Organization',
        work: 'Work Experience',
    };
    return labels[props.item.type] ?? 'Work Experience';
});
</script>

<template>
    <div
        class="p-5 sm:p-6 rounded-2xl border transition-all duration-300"
        :class="isActive
            ? 'bg-white dark:bg-zinc-900/95 border-indigo-500/50 dark:border-indigo-400/50 shadow-[0_12px_36px_-18px_rgba(99,102,241,0.5)]'
            : 'bg-white/85 dark:bg-zinc-900/75 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'"
    >
        <div class="flex flex-wrap items-start justify-between gap-2 mb-2">
            <div>
                <span class="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider mb-1 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/80">
                    {{ badgeText }}
                </span>
                <h4
                    class="font-heading text-lg sm:text-xl font-bold transition-colors duration-300"
                    :class="isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-900 dark:text-white'"
                >
                    {{ item.position }}
                </h4>
            </div>

            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 shrink-0">
                <Calendar class="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                {{ item.period }}
            </span>
        </div>

        <div class="flex items-center gap-2 text-sm font-semibold font-sans text-indigo-600 dark:text-indigo-400 mb-2.5">
            <Building2 class="w-3.5 h-3.5 shrink-0" />
            <span>{{ item.company }}</span>
        </div>

        <p class="font-sans text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {{ item.description }}
        </p>
    </div>
</template>
