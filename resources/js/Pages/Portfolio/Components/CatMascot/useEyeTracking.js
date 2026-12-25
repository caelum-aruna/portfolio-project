import { onBeforeUnmount, onMounted, ref } from 'vue';

export function useEyeTracking(targetRef, options = {}) {
    const maxOffset = options.maxOffset ?? 3.6;
    const headShift = options.headShift ?? 2.2;
    const dilateRadius = options.dilateRadius ?? 280;

    const pupilX = ref(0);
    const pupilY = ref(0);
    const headX = ref(0);
    const headY = ref(0);
    const proximity = ref(0.25);

    let reducedMotion = false;

    const handlePointerMove = (event) => {
        if (reducedMotion || event.pointerType !== 'mouse' || !targetRef.value) {
            return;
        }

        const rect = targetRef.value.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = event.clientX - centerX;
        const dy = event.clientY - centerY;
        const distance = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);

        const offset = Math.min(distance / 32, maxOffset);
        pupilX.value = Number((Math.cos(angle) * offset).toFixed(2));
        pupilY.value = Number((Math.sin(angle) * (offset * 0.72)).toFixed(2));

        const shiftRatio = offset / maxOffset;
        headX.value = Number((Math.cos(angle) * headShift * shiftRatio).toFixed(2));
        headY.value = Number((Math.sin(angle) * (headShift * 0.5) * shiftRatio).toFixed(2));

        // Pupils dilate naturally as the cursor gets closer to the cat
        const clamped = Math.max(0, 1 - distance / dilateRadius);
        proximity.value = Number(clamped.toFixed(2));
    };

    const handlePointerLeave = () => {
        pupilX.value = 0;
        pupilY.value = 0;
        headX.value = 0;
        headY.value = 0;
        proximity.value = 0.25;
    };

    onMounted(() => {
        reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        document.addEventListener('mouseleave', handlePointerLeave);
    });

    onBeforeUnmount(() => {
        window.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('mouseleave', handlePointerLeave);
    });

    return {
        pupilX,
        pupilY,
        headX,
        headY,
        proximity,
    };
}
