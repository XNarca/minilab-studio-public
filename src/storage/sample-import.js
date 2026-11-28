export async function importWavFile(file, audioContext) {
  if (!file) throw new Error('Keine Datei ausgewählt.');
  const name = file.name || 'sample.wav';
  const buffer = await file.arrayBuffer();
  let audioBuffer;
  try {
    // decodeAudioData requires user gesture in many browsers; context should be running/resumed.
    audioBuffer = await audioContext.decodeAudioData(buffer.slice(0));
  } catch (err) {
    throw new Error(`Audio konnte nicht dekodiert werden. Format/Codec ggf. nicht unterstützt. (${err?.message || err})`);
  }
  return {
    name,
    duration: audioBuffer.duration,
    audioBuffer,
    size: file.size,
    type: file.type || 'unknown',
  };
}