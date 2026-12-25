<script setup>
import { computed, ref } from 'vue';
import CatEye from './CatEye.vue';
import { useEyeTracking } from './useEyeTracking';

const mascotRef = ref(null);
const isHovered = ref(false);
const messageIndex = ref(0);

const messages = ['Meow! Scroll down', 'Nice cursor!', 'Hire Ikbal?', 'Purr-fect code'];

const { pupilX, pupilY, headX, headY, proximity } = useEyeTracking(mascotRef, {
    maxOffset: 3.8,
    headShift: 2.2,
    dilateRadius: 280,
});

const eyeDilation = computed(() => (isHovered.value ? 0.92 : proximity.value));

const handleClick = () => {
    messageIndex.value = (messageIndex.value + 1) % messages.length;
    isHovered.value = true;
};
</script>

<template>
    <div
        class="pointer-events-auto absolute -top-[70px] right-8 sm:right-16 lg:right-28 z-20 flex flex-col items-center select-none"
        @mouseenter="isHovered = true"
        @mouseleave="isHovered = false"
        @click="handleClick"
    >
        <!-- Speech Bubble -->
        <transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-1 scale-95"
            enter-to-class="opacity-100 translate-y-0 scale-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0 scale-100"
            leave-to-class="opacity-0 translate-y-1 scale-95"
        >
            <div
                v-if="isHovered"
                class="mb-1 px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[10px] font-mono font-semibold shadow-md whitespace-nowrap"
            >
                {{ messages[messageIndex] }}
            </div>
        </transition>

        <!-- Cat SVG resting paws on the top border of About section -->
        <svg
            ref="mascotRef"
            viewBox="0 0 120 76"
            class="w-[116px] h-[74px] cursor-pointer drop-shadow-sm overflow-visible"
            role="img"
            aria-label="Cat mascot with realistic eyes watching your cursor"
        >
            <!-- Head Group -->
            <g :style="{ transform: `translate(${headX}px, ${headY}px)`, transition: 'transform 120ms ease-out' }">
                <!-- Left Ear -->
                <path
                    d="M24 38 L17 9 L44 25 Z"
                    class="fill-zinc-900 dark:fill-zinc-100 stroke-zinc-700 dark:stroke-zinc-300"
                    stroke-width="1.4"
                    stroke-linejoin="round"
                />
                <path d="M26 32 L22 15 L38 25 Z" class="fill-rose-400/55 dark:fill-rose-300/75" />

                <!-- Right Ear -->
                <path
                    d="M96 38 L103 9 L76 25 Z"
                    class="fill-zinc-900 dark:fill-zinc-100 stroke-zinc-700 dark:stroke-zinc-300"
                    stroke-width="1.4"
                    stroke-linejoin="round"
                />
                <path d="M94 32 L98 15 L82 25 Z" class="fill-rose-400/55 dark:fill-rose-300/75" />

                <!-- Head Dome -->
                <path
                    d="M19 69 C19 33, 34 21, 60 21 C86 21, 101 33, 101 69 Z"
                    class="fill-zinc-900 dark:fill-zinc-100 stroke-zinc-700 dark:stroke-zinc-300"
                    stroke-width="1.4"
                />

                <!-- Forehead Tabby Stripes -->
                <g class="stroke-zinc-700/70 dark:stroke-zinc-300/90" stroke-width="1.6" stroke-linecap="round">
                    <line x1="60" y1="24" x2="60" y2="31" />
                    <line x1="54" y1="25" x2="55.5" y2="30.5" />
                    <line x1="66" y1="25" x2="64.5" y2="30.5" />
                </g>

                <!-- Whiskers -->
                <g class="stroke-zinc-500/80 dark:stroke-zinc-400" stroke-width="1.1" stroke-linecap="round">
                    <line x1="25" y1="52" x2="8" y2="48" />
                    <line x1="24" y1="56" x2="6" y2="56" />
                    <line x1="26" y1="60" x2="10" y2="63" />
                    <line x1="95" y1="52" x2="112" y2="48" />
                    <line x1="96" y1="56" x2="114" y2="56" />
                    <line x1="94" y1="60" x2="110" y2="63" />
                </g>

                <!-- Realistic Feline Eyes -->
                <CatEye
                    side="left"
                    :cx="41"
                    :cy="45"
                    :pupil-x="pupilX"
                    :pupil-y="pupilY"
                    :dilation="eyeDilation"
                />
                <CatEye
                    side="right"
                    :cx="79"
                    :cy="45"
                    :pupil-x="pupilX"
                    :pupil-y="pupilY"
                    :dilation="eyeDilation"
                />

                <!-- Nose & Mouth -->
                <path d="M56.5 54 Q60 52.5 63.5 54 L60 57.5 Z" class="fill-rose-400" />
                <path
                    d="M54 60 Q57 63 60 59.5 Q63 63 66 60"
                    fill="none"
                    class="stroke-zinc-500 dark:stroke-zinc-500"
                    stroke-width="1.4"
                    stroke-linecap="round"
                />
            </g>

            <!-- Paws resting on the About section top border -->
            <ellipse
                cx="34"
                cy="70"
                rx="10.5"
                ry="5.5"
                class="fill-zinc-800 dark:fill-zinc-200 stroke-zinc-700 dark:stroke-zinc-300"
                stroke-width="1.2"
            />
            <ellipse
                cx="86"
                cy="70"
                rx="10.5"
                ry="5.5"
                class="fill-zinc-800 dark:fill-zinc-200 stroke-zinc-700 dark:stroke-zinc-300"
                stroke-width="1.2"
            />
        </svg>
    </div>
</template>
