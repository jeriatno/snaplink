<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { 
  LinkIcon, 
  CopyIcon, 
  CheckIcon, 
  ExternalLinkIcon, 
  SparklesIcon,
  TrashIcon,
  Loader2Icon,
  RefreshCwIcon
} from 'lucide-vue-next';

interface URLMapping {
  id: string;
  url_original: string;
  url_short: string;
}

const urlOriginal = ref('');
const urlShort = ref('');
const isLoading = ref(false);
const errorMsg = ref('');
const successMsg = ref('');
const urls = ref<URLMapping[]>([]);
const copiedId = ref<string | null>(null);

const BACKEND_URL = 'http://localhost:3000';

async function fetchUrls() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/urls`);
    const json = await res.json();
    if (json.success) {
      urls.value = json.data;
    }
  } catch (err) {
    console.error('Failed to fetch URLs:', err);
  }
}

async function handleShorten() {
  if (!urlOriginal.value.trim()) {
    errorMsg.value = 'Original URL is required';
    return;
  }

  isLoading.value = true;
  errorMsg.value = '';
  successMsg.value = '';

  try {
    const res = await fetch(`${BACKEND_URL}/api/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        urlOriginal: urlOriginal.value,
        urlShort: urlShort.value || null
      })
    });
    
    const json = await res.json();
    if (json.success) {
      successMsg.value = 'URL shortened successfully!';
      urlOriginal.value = '';
      urlShort.value = '';
      await fetchUrls();
    } else {
      errorMsg.value = json.error || 'Something went wrong';
    }
  } catch (err) {
    errorMsg.value = 'Failed to connect to the server';
  } finally {
    isLoading.value = false;
  }
}

function copyToClipboard(text: string, id: string) {
  const fullUrl = `${BACKEND_URL}/${text}`;
  navigator.clipboard.writeText(fullUrl).then(() => {
    copiedId.value = id;
    setTimeout(() => {
      if (copiedId.value === id) {
        copiedId.value = null;
      }
    }, 2000);
  });
}

onMounted(() => {
  fetchUrls();
});
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center py-12 px-4 selection:bg-indigo-600 selection:text-white">
    <!-- Header -->
    <div class="w-full max-w-4xl text-center mb-10">
      <div class="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-600 px-4 py-1.5 rounded-full text-sm font-semibold mb-4 shadow-sm">
        <SparklesIcon class="w-4 h-4" /> Next-gen Link management
      </div>
      <h1 class="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
        SnapLink Shortener
      </h1>
      <p class="text-slate-600 text-base md:text-lg max-w-xl mx-auto">
        Transform long, clunky URLs into clean, memorable links in seconds. Track and manage your links in real-time.
      </p>
    </div>

    <!-- Main Container -->
    <main class="w-full max-w-3xl flex flex-col gap-8">
      <!-- Input Card -->
      <section class="bg-white border border-slate-200/80 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-100/50">
        <form @submit.prevent="handleShorten" class="flex flex-col gap-5">
          <!-- Long URL Input -->
          <div class="flex flex-col gap-2">
            <label for="urlOriginal" class="text-sm font-medium text-slate-700 flex items-center gap-1.5">
              <LinkIcon class="w-4 h-4 text-slate-400" /> Destination URL
            </label>
            <input 
              id="urlOriginal" 
              type="text" 
              v-model="urlOriginal"
              placeholder="e.g. https://google-deepmind-news.com/agentic-ai-2026"
              class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/10 transition-all"
            />
          </div>

          <!-- Short URL Input (Optional) -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex flex-col gap-2">
              <label for="urlShort" class="text-sm font-medium text-slate-700">
                Custom Alias <span class="text-slate-400 text-xs">(Optional)</span>
              </label>
              <div class="flex rounded-xl overflow-hidden border border-slate-200 focus-within:border-indigo-600 focus-within:ring-2 focus-within:ring-indigo-600/10 transition-all">
                <span class="bg-slate-100 border-r border-slate-200 px-3 py-3 text-sm text-slate-500 select-none flex items-center">
                  snap.link/
                </span>
                <input 
                  id="urlShort" 
                  type="text" 
                  v-model="urlShort"
                  placeholder="custom-alias"
                  class="w-full bg-slate-50 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <!-- Action Button -->
            <div class="flex items-end">
              <button 
                type="submit"
                :disabled="isLoading"
                class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-indigo-600/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Loader2Icon v-if="isLoading" class="w-5 h-5 animate-spin" />
                <span v-else>Shorten Link</span>
              </button>
            </div>
          </div>

          <!-- Feedback messages -->
          <Transition name="fade">
            <div v-if="errorMsg" class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm" role="alert">
              {{ errorMsg }}
            </div>
          </Transition>
          <Transition name="fade">
            <div v-if="successMsg" class="bg-emerald-50 border border-emerald-200 text-emerald-600 px-4 py-3 rounded-xl text-sm" role="alert">
              {{ successMsg }}
            </div>
          </Transition>
        </form>
      </section>

      <!-- History / List Card -->
      <section class="bg-white border border-slate-200/80 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-100/50">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-bold tracking-tight text-slate-800">Your shortened URLs</h2>
          <button @click="fetchUrls" class="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-indigo-600 transition-colors" title="Refresh list">
            <RefreshCwIcon class="w-4 h-4" />
          </button>
        </div>

        <!-- Empty State -->
        <div v-if="urls.length === 0" class="text-center py-12 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
          <LinkIcon class="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p class="text-slate-400 text-sm">No URLs shortened yet. Try shortening one above!</p>
        </div>

        <!-- URL List -->
        <div v-else class="flex flex-col gap-3">
          <div 
            v-for="item in urls" 
            :key="item.id"
            class="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-slate-300/80 transition-colors shadow-sm"
          >
            <!-- Details -->
            <div class="flex-1 min-w-0 flex flex-col gap-1">
              <div class="flex items-center gap-2">
                <a 
                  :href="`${BACKEND_URL}/${item.url_short}`" 
                  target="_blank"
                  class="font-bold text-indigo-600 hover:text-indigo-500 break-all flex items-center gap-1 group text-sm md:text-base"
                >
                  {{ BACKEND_URL }}/{{ item.url_short }}
                  <ExternalLinkIcon class="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </div>
              <p class="text-xs text-slate-400 truncate" :title="item.url_original">
                {{ item.url_original }}
              </p>
            </div>

            <!-- Actions -->
            <div class="flex items-center gap-2 self-end md:self-center">
              <button 
                @click="copyToClipboard(item.url_short, item.id)"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-600 text-xs font-semibold cursor-pointer transition-colors"
              >
                <component :is="copiedId === item.id ? CheckIcon : CopyIcon" class="w-3.5 h-3.5" :class="{'text-emerald-500': copiedId === item.id}" />
                <span>{{ copiedId === item.id ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
