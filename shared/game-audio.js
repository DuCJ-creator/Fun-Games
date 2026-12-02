(() => {
  let context;

  function tone(frequency, duration, type = "sine", delay = 0, volume = .08) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    context ||= new AudioContext();
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + .02);
  }

  const patterns = {
    place: () => tone(560, .1, "sine", 0, .07),
    capture: () => { tone(420, .1, "triangle", 0, .07); tone(250, .16, "triangle", .07, .06); },
    click: () => tone(760, .055, "sine", 0, .045),
    hint: () => { tone(640, .12, "sine", 0, .05); tone(930, .18, "sine", .09, .05); },
    win: () => [523, 659, 784, 1047].forEach((note, index) => tone(note, .28, "sine", index * .1, .055))
  };

  document.querySelectorAll("audio[data-tone]").forEach(audio => {
    audio.play = () => {
      patterns[audio.dataset.tone]?.();
      return Promise.resolve();
    };
  });
})();
