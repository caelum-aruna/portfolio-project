<script setup>
import { ref } from 'vue';

const root = ref(null);
const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function handlePointerMove(event) {
    if (prefersReducedMotion() || event.pointerType !== 'mouse' || !root.value) {
        return;
    }

    const rect = root.value.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const vx = event.clientX / window.innerWidth;
    const vy = event.clientY / window.innerHeight;

    root.value.style.setProperty('--mx', `${x * 100}%`);
    root.value.style.setProperty('--my', `${y * 100}%`);
    root.value.style.setProperty('--ry', `${(vx - 0.5) * 10 - 4}deg`);
    root.value.style.setProperty('--rx', `${(0.5 - vy) * 8}deg`);
}

function handlePointerLeave() {
    if (!root.value) {
        return;
    }

    root.value.style.setProperty('--mx', '70%');
    root.value.style.setProperty('--my', '40%');
    root.value.style.setProperty('--rx', '3deg');
    root.value.style.setProperty('--ry', '-8deg');
}
</script>

<template>
    <div ref="root" class="fx" @pointermove="handlePointerMove" @pointerleave="handlePointerLeave">
        <div class="fx-grid" aria-hidden="true"></div>
        <div class="fx-content">
            <slot />
        </div>
    </div>
</template>

<style scoped>
.fx {
    position: relative;
    overflow: hidden;
    isolation: isolate;
    --mx: 70%;
    --my: 40%;
    --rx: 3deg;
    --ry: -8deg;
}

.fx-content {
    position: relative;
}

/* Cursor-following indigo ambient spotlight */
.fx::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    background:
        radial-gradient(560px circle at var(--mx) var(--my), rgb(79 70 229 / 0.24), transparent 70%),
        radial-gradient(640px circle at 90% 8%, rgb(14 165 233 / 0.16), transparent 70%);
}

/* Slowly drifting grid spanning seamlessly across all sections */
.fx-grid {
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background-image:
        linear-gradient(rgb(79 70 229 / 0.14) 1px, transparent 1px),
        linear-gradient(90deg, rgb(79 70 229 / 0.14) 1px, transparent 1px);
    background-size: 44px 44px;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 3%, #000 97%, transparent 100%);
    mask-image: linear-gradient(to bottom, transparent 0%, #000 3%, #000 97%, transparent 100%);
    animation: fx-grid-drift 6s linear infinite;
}

@keyframes fx-grid-drift {
    to {
        background-position: 44px 44px;
    }
}

/* Flowing gradient text */
.fx :deep(.fx-name) {
    background: linear-gradient(90deg, #4f46e5, #0ea5e9, #a855f7, #4f46e5) 0 0 / 300% 100%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: fx-name-flow 8s linear infinite;
}

@keyframes fx-name-flow {
    to {
        background-position: 300% 0;
    }
}

/* 3D perspective tilt for code editor showcase */
.fx :deep(.fx-tilt) {
    transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry));
    transition: transform 0.2s ease-out;
    box-shadow: 0 40px 80px -24px rgb(79 70 229 / 0.5);
}

@media (max-width: 768px) {
    .fx :deep(.fx-tilt) {
        transform: none;
    }
}

@media (prefers-reduced-motion: reduce) {
    .fx-grid,
    .fx :deep(.fx-name) {
        animation: none;
    }

    .fx :deep(.fx-tilt) {
        transform: none;
    }
}
</style>

