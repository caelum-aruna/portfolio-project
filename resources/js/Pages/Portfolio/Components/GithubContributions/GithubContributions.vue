<script setup>
import { computed, ref } from 'vue';
import ContributionHeader from './ContributionHeader.vue';
import {
    LEVEL_CLASSES,
    WEEKDAY_LABELS,
    formatContributionDate,
    getCellAnimationStyle,
} from './contributionUtils';
import { useContributions } from './useContributions';

const props = defineProps({
    githubUrl: {
        type: String,
        default: '',
    },
    compact: {
        type: Boolean,
        default: false,
    },
});

const urlRef = computed(() => props.githubUrl);
const {
    username,
    weeks,
    monthLabels,
    totalCount,
    longestStreak,
    activeDays,
    isLoading,
    isLive,
    animationSeed,
    replayAnimation,
} = useContributions(urlRef);

const hoveredDay = ref(null);

const monthLabelForWeek = (weekIndex) => {
    const match = monthLabels.value.find((m) => m.index === weekIndex);
    return match ? match.label : '';
};
</script>

<template>
    <div
        class="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 font-sans"
        :class="compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'"
    >
        <ContributionHeader
            :compact="compact"
            :is-loading="isLoading"
            :is-live="isLive"
            :total-count="totalCount"
            :username="username"
            @replay="replayAnimation"
        />

        <!-- Scrollable Heatmap Grid -->
        <div class="overflow-x-auto pb-2">
            <div :key="animationSeed" class="inline-flex flex-col gap-1 min-w-max">
                <!-- Month Labels -->
                <div class="flex gap-[3px] pl-7 text-[10px] font-mono text-zinc-400 dark:text-zinc-500 h-4">
                    <div
                        v-for="(_, wIdx) in weeks"
                        :key="`m-${wIdx}`"
                        class="w-[11px] shrink-0 overflow-visible whitespace-nowrap"
                    >
                        {{ monthLabelForWeek(wIdx) }}
                    </div>
                </div>

                <!-- Weekday Labels + Cells -->
                <div class="flex gap-1.5">
                    <div class="flex flex-col gap-[3px] w-6 shrink-0 text-[9px] font-mono text-zinc-400 dark:text-zinc-500 leading-[11px]">
                        <span v-for="(label, idx) in WEEKDAY_LABELS" :key="idx" class="h-[11px]">
                            {{ label }}
                        </span>
                    </div>

                    <div class="flex gap-[3px]">
                        <div
                            v-for="(week, wIdx) in weeks"
                            :key="`w-${wIdx}`"
                            class="flex flex-col gap-[3px]"
                        >
                            <div
                                v-for="(day, dIdx) in week"
                                :key="day.date"
                                @mouseenter="hoveredDay = day"
                                @mouseleave="hoveredDay = null"
                                :style="getCellAnimationStyle(wIdx, dIdx, day.level)"
                                :class="[
                                    'contrib-cell w-[11px] h-[11px] rounded-[2px] border border-black/5 dark:border-white/5 cursor-pointer transition-transform duration-150 hover:scale-125 hover:z-10',
                                    day.level > 0 ? 'contrib-wave-active' : 'contrib-wave-empty',
                                    LEVEL_CLASSES[day.level] || LEVEL_CLASSES[0],
                                ]"
                            ></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Footer Stats & Legend -->
        <div class="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
            <div class="min-h-[16px]">
                <template v-if="hoveredDay">
                    <span class="font-semibold text-zinc-900 dark:text-white">{{ hoveredDay.count }} contributions</span>
                    <span> on {{ formatContributionDate(hoveredDay.date) }}</span>
                </template>
                <template v-else>
                    <span>{{ activeDays }} active days</span>
                    <span class="mx-2 text-zinc-300 dark:text-zinc-700">|</span>
                    <span>{{ longestStreak }} day streak</span>
                </template>
            </div>

            <div class="flex items-center gap-1.5 text-[10px]">
                <span>Less</span>
                <span
                    v-for="(cls, idx) in LEVEL_CLASSES"
                    :key="idx"
                    class="w-[10px] h-[10px] rounded-[2px] border border-black/5 dark:border-white/5"
                    :class="cls"
                ></span>
                <span>More</span>
            </div>
        </div>
    </div>
</template>

<style scoped>
.contrib-level-0 { background-color: #ebedf0; }
.contrib-level-1 { background-color: #9be9a8; }
.contrib-level-2 { background-color: #40c463; }
.contrib-level-3 { background-color: #30a14e; }
.contrib-level-4 {
    background-color: #216e39;
    box-shadow: 0 0 6px rgba(45, 164, 78, 0.45);
}

:global(.dark) .contrib-level-0 { background-color: #161b22; }
:global(.dark) .contrib-level-1 { background-color: #0e4429; }
:global(.dark) .contrib-level-2 { background-color: #006d32; }
:global(.dark) .contrib-level-3 { background-color: #26a641; }
:global(.dark) .contrib-level-4 {
    background-color: #39d353;
    box-shadow: 0 0 6px rgba(57, 211, 83, 0.65);
}

@keyframes contribWaveActive {
    0%, 100% {
        opacity: 0.45;
        transform: scale(0.92);
        filter: brightness(0.9);
    }
    18% {
        opacity: 1;
        transform: scale(1.18);
        filter: brightness(1.3);
    }
    40% {
        opacity: 0.92;
        transform: scale(1);
        filter: brightness(1);
    }
}

@keyframes contribWaveEmpty {
    0%, 100% {
        opacity: 0.7;
    }
    18% {
        opacity: 1;
    }
    36% {
        opacity: 0.7;
    }
}

.contrib-wave-active {
    animation: contribWaveActive 3600ms ease-in-out infinite;
}

.contrib-wave-empty {
    animation: contribWaveEmpty 3600ms ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
    .contrib-wave-active,
    .contrib-wave-empty {
        opacity: 1;
        transform: none;
        filter: none;
        animation: none;
    }
}
</style>
