<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import TimelineCard from './TimelineCard.vue';
import { useTimelineProgress } from './useTimelineProgress';

const props = defineProps({
    items: { type: Array, required: true },
    emptyText: { type: String, default: 'No entries yet.' },
});

const trackRef = ref(null);
const itemRefs = ref([]);
const railTop = ref(24);
const railHeight = ref(160);

const itemCount = computed(() => props.items.length);
const { rawCycle, progress, beamOpacity, activeIndex, isPaused, nodeState, jumpTo } = useTimelineProgress(
    itemCount,
    { stepDurationMs: 5200 },
);

const beamStyle = computed(() => ({
    transform: `scaleY(${progress.value.toFixed(4)})`,
    opacity: beamOpacity.value.toFixed(3),
}));

const sparks = computed(() => {
    const base = rawCycle.value;
    return [0.16, 0.42, 0.68].map((offset, idx) => {
        const pos = (base + offset) % 1;
        const edgeFade = Math.min(pos / 0.12, (1 - pos) / 0.12, 1);
        return {
            id: idx,
            transform: `translate(-50%, ${(pos * railHeight.value).toFixed(1)}px)`,
            opacity: (edgeFade * (0.75 - idx * 0.15)).toFixed(3),
        };
    });
});

const measureRail = () => {
    const track = trackRef.value;
    const els = itemRefs.value.filter(Boolean);
    if (!track || els.length === 0) {
        return;
    }

    const trackRect = track.getBoundingClientRect();
    if (els.length === 1) {
        railTop.value = 12;
        railHeight.value = Math.max(120, trackRect.height - 24);
        return;
    }

    const firstTop = els[0].getBoundingClientRect().top - trackRect.top + 35;
    const lastTop = els[els.length - 1].getBoundingClientRect().top - trackRect.top + 35;
    railTop.value = Math.max(0, firstTop);
    railHeight.value = Math.max(80, lastTop - firstTop);
};

let resizeObserver = null;

onMounted(() => {
    nextTick(measureRail);
    resizeObserver = new ResizeObserver(measureRail);
    if (trackRef.value) {
        resizeObserver.observe(trackRef.value);
    }
});

onBeforeUnmount(() => {
    resizeObserver?.disconnect();
});

watch(() => props.items.length, () => nextTick(measureRail));
</script>

<template>
    <div>
        <div
            v-if="items.length === 0"
            class="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/50 py-14 px-6 text-center"
        >
            <p class="text-sm font-mono text-zinc-500 dark:text-zinc-400">
                {{ emptyText }}
            </p>
        </div>

        <!-- Vertical Progress Track -->
        <div
            v-else
            ref="trackRef"
            class="relative pl-10 sm:pl-12 space-y-6"
            @mouseenter="isPaused = true"
            @mouseleave="isPaused = false"
        >
            <!-- Clean Vertical Rail + GPU-Composited Purple/Indigo Progress Beam -->
            <div
                class="pointer-events-none absolute left-4 sm:left-5 w-4 -translate-x-1/2"
                :style="{ top: `${railTop}px`, height: `${railHeight}px` }"
                aria-hidden="true"
            >
                <div class="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-zinc-300/80 dark:bg-zinc-800 rounded-full"></div>

                <!-- Smooth GPU-scaled Progress Beam -->
                <div
                    class="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] origin-top rounded-full bg-gradient-to-b from-indigo-600/45 via-indigo-400 to-violet-200 shadow-[0_0_14px_rgba(129,140,248,0.85)] will-change-transform"
                    :style="beamStyle"
                ></div>

                <!-- Subtle Drifting Energy Sparks -->
                <span
                    v-for="spark in sparks"
                    :key="spark.id"
                    class="absolute top-0 left-1/2 w-1 h-1 rounded-full bg-violet-400 shadow-[0_0_6px_#a78bfa] will-change-transform"
                    :style="{ transform: spark.transform, opacity: spark.opacity }"
                ></span>
            </div>

            <!-- Timeline Items -->
            <div
                v-for="(item, idx) in items"
                :key="item.id"
                :ref="(el) => (itemRefs[idx] = el)"
                class="relative group cursor-pointer"
                @click="jumpTo(idx)"
            >
                <!-- Milestone Node -->
                <div class="absolute -left-[31px] sm:-left-[35px] top-7 z-10 flex items-center justify-center w-3.5 h-3.5">
                    <span
                        v-if="nodeState(idx) === 'active'"
                        class="node-halo absolute inset-[-8px] rounded-full border border-indigo-400/60 bg-indigo-500/15"
                    ></span>
                    <span
                        class="relative block rounded-full transition-all duration-500 ease-out"
                        :class="{
                            'w-3.5 h-3.5 bg-white ring-2 ring-indigo-400 shadow-[0_0_14px_rgba(129,140,248,0.95)]': nodeState(idx) === 'active',
                            'w-3 h-3 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.7)]': nodeState(idx) === 'completed',
                            'w-2.5 h-2.5 bg-zinc-200 dark:bg-zinc-900 border-2 border-zinc-400 dark:border-zinc-600': nodeState(idx) === 'upcoming',
                        }"
                    ></span>
                </div>

                <TimelineCard :item="item" :is-active="idx === activeIndex" />
            </div>
        </div>
    </div>
</template>

<style scoped>
@keyframes softHalo {
    0% {
        transform: scale(0.75);
        opacity: 0.75;
    }
    70% {
        transform: scale(1.6);
        opacity: 0;
    }
    100% {
        transform: scale(1.6);
        opacity: 0;
    }
}

.node-halo {
    animation: softHalo 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

@media (prefers-reduced-motion: reduce) {
    .node-halo {
        animation: none;
        opacity: 0.4;
    }
}
</style>
