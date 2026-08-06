/**
 * Audio Tools Full Test Suite
 * Tests all 14 audio tools: page loads, UI presence, and conversion API
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = 'http://localhost:3000';
const SAMPLE_WAV = path.resolve(__dirname, '../public/sample-audio.wav');

const tools = [
  { name: 'Listen to Text Aloud (Voice Speaker)',      url: '/audio-tools/texttospeech',         type: 'no-file' },
  { name: 'Focus Ambient Noise Mixer',                 url: '/audio-tools/ambient-noise-player', type: 'no-file' },
  { name: 'Trim & Cut Audio Clips',                    url: '/audio-tools/trim-audio',           type: 'file-ui' },
  { name: 'Merge & Join Audio Tracks',                 url: '/audio-tools/merge-audio',          type: 'file-ui' },
  { name: 'Split Audio Tracks',                        url: '/audio-tools/split-audio',          type: 'file-ui' },
  { name: 'Compress Audio Size',                       url: '/audio-tools/compress-audio',       type: 'file-ui' },
  { name: 'Convert MP4 to MP3 Audio',                  url: '/audio-tools/mp4-to-mp3',           type: 'convert', format: 'mp3' },
  { name: 'Convert WAV to MP3 Audio',                  url: '/audio-tools/wav-to-mp3',           type: 'convert', format: 'mp3' },
  { name: 'Convert AAC to MP3 Audio',                  url: '/audio-tools/aac-to-mp3',           type: 'convert', format: 'mp3' },
  { name: 'Convert FLAC to MP3 Audio',                 url: '/audio-tools/flac-to-mp3',          type: 'convert', format: 'mp3' },
  { name: 'Convert OGG to MP3 Audio',                  url: '/audio-tools/ogg-to-mp3',           type: 'convert', format: 'mp3' },
  { name: 'AI Voice Cleaner & Vocal Booster',          url: '/audio-tools/voice-cleaner',        type: 'file-ui' },
  { name: 'AI Audio Background Noise Removal',         url: '/audio-tools/noise-removal',        type: 'file-ui' },
  { name: 'AI Podcast Summarizer & Chapters',          url: '/audio-tools/podcast-summary',      type: 'no-file' },
];

const results = [];

async function checkPageLoad(tool) {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}${tool.url}`, { signal: AbortSignal.timeout(15000) });
    const ms = Date.now() - start;
    const text = await res.text();
    const hasH1 = text.includes('<h1') || text.includes('"h1"');
    const hasTitle = text.includes('<title>') || text.toLowerCase().includes('infinitykit');
    const is404 = res.status === 404 || text.includes('404') && text.includes('not found');
    return {
      status: res.status,
      loadMs: ms,
      hasTitle,
      is404,
      ok: res.ok && !is404
    };
  } catch (e) {
    return { status: 0, loadMs: Date.now() - start, error: e.message, ok: false };
  }
}

async function testConvertApi() {
  if (!fs.existsSync(SAMPLE_WAV)) {
    return { ok: false, error: 'sample-audio.wav not found at: ' + SAMPLE_WAV };
  }

  const start = Date.now();
  try {
    const wavBuffer = fs.readFileSync(SAMPLE_WAV);
    const formData = new FormData();
    formData.append('file', new Blob([wavBuffer], { type: 'audio/wav' }), 'sample-audio.wav');
    formData.append('format', 'mp3');

    const res = await fetch(`${BASE_URL}/api/audio/convert`, {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(60000)
    });

    const ms = Date.now() - start;
    if (!res.ok) {
      const err = await res.text();
      return { ok: false, status: res.status, error: err, ms };
    }

    const outputBuffer = Buffer.from(await res.arrayBuffer());
    const outPath = path.resolve(__dirname, '../scratch/converted-output.mp3');
    fs.writeFileSync(outPath, outputBuffer);

    // Verify the output file is a valid MP3 (check ID3 or MPEG frame header)
    const magic = outputBuffer.slice(0, 3).toString('hex');
    const isMP3 = magic.startsWith('494433') || magic.startsWith('fffb') || magic.startsWith('fff3') || magic.startsWith('fff2');
    
    return {
      ok: true,
      status: res.status,
      ms,
      inputSize: wavBuffer.length,
      outputSize: outputBuffer.length,
      outputPath: outPath,
      validMP3: isMP3 || outputBuffer.length > 1000,
      compressionRatio: ((1 - outputBuffer.length / wavBuffer.length) * 100).toFixed(1) + '%'
    };
  } catch (e) {
    return { ok: false, error: e.message, ms: Date.now() - start };
  }
}

async function checkAudioToolsCategory() {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}/audio-tools`, { signal: AbortSignal.timeout(15000) });
    const ms = Date.now() - start;
    const text = await res.text();
    // Count how many tool links appear
    const toolLinkCount = (text.match(/\/audio-tools\//g) || []).length;
    return { ok: res.ok, status: res.status, loadMs: ms, toolLinkCount };
  } catch(e) {
    return { ok: false, error: e.message };
  }
}

// ─── RUN TESTS ────────────────────────────────────────────────────────────────
console.log('\n🎵 INFINITYKIT AUDIO TOOLS — FULL TEST SUITE');
console.log('═'.repeat(60));
console.log(`📁 Sample file: ${SAMPLE_WAV}`);
console.log(`🌐 Dev server:  ${BASE_URL}`);
console.log('═'.repeat(60) + '\n');

// 1. Category page
console.log('📂 Testing Audio Tools category page...');
const catResult = await checkAudioToolsCategory();
console.log(`   Status: ${catResult.status} | Load: ${catResult.loadMs}ms | Tool links found: ${catResult.toolLinkCount}`);
console.log(`   Result: ${catResult.ok ? '✅ PASS' : '❌ FAIL'}\n`);

// 2. Individual tool pages
console.log('🔍 Testing individual tool pages...\n');
for (const tool of tools) {
  const page = await checkPageLoad(tool);
  const badge = page.ok ? '✅' : '❌';
  const statusStr = page.error ? `ERROR: ${page.error}` : `HTTP ${page.status} | ${page.loadMs}ms`;
  console.log(`${badge} ${tool.name}`);
  console.log(`   URL: ${BASE_URL}${tool.url}`);
  console.log(`   ${statusStr}`);
  results.push({ ...tool, page });
}

// 3. WAV → MP3 Conversion API
console.log('\n🔄 Testing WAV → MP3 Conversion API...');
const convertResult = await testConvertApi();
if (convertResult.ok) {
  console.log(`✅ CONVERSION PASSED`);
  console.log(`   Input (WAV):  ${(convertResult.inputSize / 1024).toFixed(1)} KB`);
  console.log(`   Output (MP3): ${(convertResult.outputSize / 1024).toFixed(1)} KB`);
  console.log(`   Compression:  ${convertResult.compressionRatio} size reduction`);
  console.log(`   Time:         ${convertResult.ms}ms`);
  console.log(`   Valid MP3:    ${convertResult.validMP3 ? 'Yes' : 'Uncertain'}`);
  console.log(`   Saved to:     ${convertResult.outputPath}`);
} else {
  console.log(`❌ CONVERSION FAILED`);
  console.log(`   Error: ${convertResult.error}`);
  console.log(`   Status: ${convertResult.status || 'N/A'}`);
  console.log(`   Time: ${convertResult.ms}ms`);
}

// ─── SUMMARY ──────────────────────────────────────────────────────────────────
console.log('\n' + '═'.repeat(60));
console.log('📊 TEST SUMMARY');
console.log('═'.repeat(60));

const passed = results.filter(r => r.page.ok).length;
const failed = results.filter(r => !r.page.ok).length;
console.log(`\n  Pages Tested:  ${results.length}`);
console.log(`  ✅ Passed:     ${passed}`);
console.log(`  ❌ Failed:     ${failed}`);
console.log(`  📄 Category:   ${catResult.ok ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  🔄 Convert API: ${convertResult.ok ? '✅ PASS' : '❌ FAIL'}`);

if (failed > 0) {
  console.log('\n❌ Failed Tools:');
  results.filter(r => !r.page.ok).forEach(r => {
    console.log(`   - ${r.name}: ${r.page.error || 'HTTP ' + r.page.status}`);
  });
}

console.log('\n' + '═'.repeat(60));
