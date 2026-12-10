// Reference songs: a well-known piece for each of the 24 keys, to help you
// remember what each key (and its root note) sounds like.
//
// Keys are those of the original recording or score. To change or add a song,
// edit the lists below: `key` is the root note (C, F#, Bb…), `mode` is
// 'major' or 'minor'.
window.Scales = window.Scales || {};

(function (S) {
  'use strict';

  const song = (title, artist, note) => ({ title, artist, note: note || '' });

  S.SONGS = [
    // ---- Major keys
    { key: 'C', mode: 'major', songs: [song('Let It Be', 'The Beatles'), song('Imagine', 'John Lennon')] },
    { key: 'G', mode: 'major', songs: [song("Knockin' on Heaven's Door", 'Bob Dylan'), song('Brown Eyed Girl', 'Van Morrison')] },
    { key: 'D', mode: 'major', songs: [song('Canon in D', 'Johann Pachelbel')] },
    { key: 'A', mode: 'major', songs: [song('Someone Like You', 'Adele')] },
    { key: 'E', mode: 'major', songs: [song("Don't Stop Believin'", 'Journey')] },
    { key: 'B', mode: 'major', songs: [song('Nocturne Op. 9 No. 3', 'Frédéric Chopin')] },
    { key: 'Gb', mode: 'major', songs: [song('Impromptu Op. 90 No. 3', 'Franz Schubert')] },
    { key: 'Db', mode: 'major', songs: [song('Clair de Lune', 'Claude Debussy')] },
    { key: 'Ab', mode: 'major', songs: [song('Pathétique Sonata, 2nd movement', 'Ludwig van Beethoven')] },
    { key: 'Eb', mode: 'major', songs: [song('Your Song', 'Elton John'), song('Symphony No. 3 "Eroica"', 'Ludwig van Beethoven')] },
    { key: 'Bb', mode: 'major', songs: [song('Piano Trio "Archduke"', 'Ludwig van Beethoven')] },
    { key: 'F', mode: 'major', songs: [song('Hey Jude', 'The Beatles')] },

    // ---- Minor keys
    { key: 'A', mode: 'minor', songs: [song('Stairway to Heaven', 'Led Zeppelin', 'the guitar intro'), song('Für Elise', 'Ludwig van Beethoven')] },
    { key: 'E', mode: 'minor', songs: [song('Seven Nation Army', 'The White Stripes')] },
    { key: 'B', mode: 'minor', songs: [song('Hotel California', 'Eagles')] },
    { key: 'F#', mode: 'minor', songs: [song('Billie Jean', 'Michael Jackson')] },
    { key: 'C#', mode: 'minor', songs: [song('"Moonlight" Sonata, 1st movement', 'Ludwig van Beethoven')] },
    { key: 'G#', mode: 'minor', songs: [song('La Campanella', 'Franz Liszt')] },
    { key: 'Eb', mode: 'minor', songs: [song('Superstition', 'Stevie Wonder')] },
    { key: 'Bb', mode: 'minor', songs: [song('Piano Sonata No. 2 ("Funeral March")', 'Frédéric Chopin')] },
    { key: 'F', mode: 'minor', songs: [song('Hello', 'Adele')] },
    { key: 'C', mode: 'minor', songs: [song('Symphony No. 5', 'Ludwig van Beethoven')] },
    { key: 'G', mode: 'minor', songs: [song('Symphony No. 40', 'Wolfgang Amadeus Mozart')] },
    { key: 'D', mode: 'minor', songs: [song('Toccata and Fugue in D minor', 'Johann Sebastian Bach')] },
  ];

  // Circle of fifths: each step clockwise adds a sharp (or removes a flat).
  // The minor key on the same spoke is the relative minor (same notes).
  S.FIFTHS = {
    major: ['C', 'G', 'D', 'A', 'E', 'B', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F'],
    minor: ['A', 'E', 'B', 'F#', 'C#', 'G#', 'Eb', 'Bb', 'F', 'C', 'G', 'D'],
    // Same key, other spelling (shown in small text).
    alt: { Gb: 'F#', Eb: 'D#' },
    // Number of sharps (+) or flats (−) for each spoke.
    accidentals: [0, 1, 2, 3, 4, 5, -6, -5, -4, -3, -2, -1],
  };

  S.songsFor = (key, mode) => (S.SONGS.find((x) => x.key === key && x.mode === mode) || { songs: [] }).songs;
})(window.Scales);
