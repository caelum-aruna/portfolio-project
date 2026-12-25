import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
}

export function useTimelineProgress(itemCountRef, options = {}) {
    const stepDurationMs = options.stepDurationMs ?? 5200;
    const rawCycle = ref(0);
    const isPaused = ref(false);

    let rafId = null;
    let lastTime = 0;
    let reducedMotion = false;

    const totalDuration = computed(() => Math.max(1, itemCountRef.value) * stepDurationMs);

    // Spend 85% of the cycle smoothly traversing 0 -> 1, and 15% gently resting & fading before restarting
    const progress = computed(() => {
        const t = Math.min(rawCycle.value / 0.85, 1);
        return easeInOutSine(t);
    });

    const beamOpacity = computed(() => {
        if (reducedMotion) {
            return 1;
        }
        if (rawCycle.value < 0.05) {
            return rawCycle.value / 0.05;
        }
        if (rawCycle.value > 0.9) {
            return Math.max(0, (1 - rawCycle.value) / 0.1);
        }
        return 1;
    });

    const activeIndex = computed(() => {
        const count = itemCountRef.value;
        if (count <= 1) {
            return 0;
        }

        const scaled = progress.value * (count - 1);
        return Math.min(count - 1, Math.round(scaled));
    });

    const nodeFraction = (index) => {
        const count = itemCountRef.value;
        if (count <= 1) {
            return 0.5;
        }
        return index / (count - 1);
    };

    const nodeState = (index) => {
        const count = itemCountRef.value;
        if (count <= 1) {
            return 'active';
        }
        if (index === activeIndex.value) {
            return 'active';
        }
        return progress.value >= nodeFraction(index) - 0.02 ? 'completed' : 'upcoming';
    };

    const jumpTo = (index) => {
        const count = itemCountRef.value;
        const target = count <= 1 ? 0.42 : (index / (count - 1)) * 0.85;
        rawCycle.value = target;
    };

    const tick = (timestamp) => {
        if (!lastTime) {
            lastTime = timestamp;
        }

        const delta = Math.min(timestamp - lastTime, 64);
        lastTime = timestamp;

        if (!isPaused.value && !reducedMotion) {
            rawCycle.value = (rawCycle.value + delta / totalDuration.value) % 1;
        }

        rafId = requestAnimationFrame(tick);
    };

    onMounted(() => {
        reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        if (reducedMotion) {
            rawCycle.value = 0.85;
            return;
        }
        rafId = requestAnimationFrame(tick);
    });

    onBeforeUnmount(() => {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
        }
    });

    watch(itemCountRef, () => {
        rawCycle.value = reducedMotion ? 0.85 : 0;
    });

    return {
        rawCycle,
        progress,
        beamOpacity,
        activeIndex,
        isPaused,
        nodeState,
        jumpTo,
    };
}
