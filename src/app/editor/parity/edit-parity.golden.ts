// Generated, do not edit. Milestone 2, feature 15 "Parity check and release".
// Spec: docs/milestones/02-editor/15-parity-check-and-release.md
//
// The old editor (KalimbaPrintSong.vue) after each scenario of edit-parity.scenarios.ts, captured
// 2026-12-08 in headless Chrome from a scratch copy of the old app with only the demo song
// injected. `document`: the body the old Save posted, as canonicalJson(). `editing`: the edit-mode
// score after Save, as canonicalEditingDom(). `a4`/`a5`: the old read-only score of that document
// (?size=a4|a5), as canonicalScoreDom(). Both forms are in edit-parity.canonical.ts.

export interface OldEditGolden {
  readonly document: string;
  readonly editing: string;
  readonly a4: string;
  readonly a5: string;
}

export const OLD_EDITS: Record<string, OldEditGolden> = {
  'notes-and-times': {
    document: `{
  "artist": "Ludwig van Beethoven",
  "bpm": 100,
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "note": "e1",
          "time": "half"
        },
        {
          "note": "c1",
          "time": "half"
        }
      ],
      "sectionLabel": "A",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "rest",
          "time": "fourthRest"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourthRest"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "A'",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "B",
      "sectionStart": true,
      "startsRepeat": true
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "A'",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "endsRepeat": true,
      "notes": [
        {
          "note": "c1",
          "time": "half"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "ode-to-joy",
  "origin": "German",
  "published": true,
  "tags": [
    "Classical",
    "Easy"
  ],
  "time": "4/4",
  "title": "Ode to Joy"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 7ca37aea "E3C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f61b2e31 "">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 57f7400c "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e2c6c386 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f8567ac0 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 527b9c21 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3b446eba "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 82b3a588 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fb487338 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="start-repeat-sign">
      </div>
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e3db8633 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e3db8633 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bcdaf043 "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 82b3a588 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fb487338 "C1">
      </div>
      <div class="end-repeat-sign">
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Ode to Joy
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7ca37aea "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 57f7400c "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e2c6c386 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f8567ac0 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 527b9c21 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3b446eba "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="start-repeat-sign">
        </div>
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="end-repeat-sign">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Ode to Joy
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7ca37aea "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 57f7400c "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e2c6c386 "A6">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f8567ac0 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 527b9c21 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3b446eba "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="start-repeat-sign">
        </div>
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="end-repeat-sign">
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
  'insert-and-delete': {
    document: `{
  "artist": "Ludwig van Beethoven",
  "bpm": 100,
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "A",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "A'",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "B",
      "sectionStart": true,
      "startsRepeat": true
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "A'",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "endsRepeat": true,
      "notes": [
        {
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "rest",
          "time": "fourthRest"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "ode-to-joy",
  "origin": "German",
  "published": true,
  "tags": [
    "Classical",
    "Easy"
  ],
  "time": "4/4",
  "title": "Ode to Joy"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d0d5560 "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 527b9c21 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3b446eba "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 82b3a588 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fb487338 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="start-repeat-sign">
      </div>
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e3db8633 "F4">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e3db8633 "F4">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bcdaf043 "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 82b3a588 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fb487338 "C1">
      </div>
      <div class="end-repeat-sign">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fb487338 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f61b2e31 "">
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Ode to Joy
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d0d5560 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 527b9c21 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3b446eba "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="start-repeat-sign">
        </div>
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="end-repeat-sign">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Ode to Joy
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d0d5560 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 527b9c21 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3b446eba "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="start-repeat-sign">
        </div>
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="end-repeat-sign">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
  'flags-and-row-starts': {
    document: `{
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "endsBar": true,
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ],
      "startsRepeat": true
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "endsRepeat": true,
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "hidden": true,
      "notes": [
        {
          "note": "g",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "rest",
          "time": "fourthRest"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a4",
        "a5"
      ],
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "rest",
          "time": "fourthRest"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "dottedEighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "sixteenth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "rest",
          "time": "fourthRest"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "en-elmentem-a-vasarba-felpenzzel",
  "origin": "Hungarian",
  "published": false,
  "tags": [
    "Folk"
  ],
  "time": "2/4",
  "title": "Én elmentem a vásárba félpénzzel"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        2
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="start-repeat-sign">
      </div>
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
      <div class="end-repeat-sign">
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c13fd345 "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f61b2e31 "">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d0d5560 "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f61b2e31 "">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bfedcd15 "B7">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 82203c5d "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1be4176f "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 41e7a3c7 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e3db8633 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d0d5560 "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f61b2e31 "">
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Én elmentem a vásárba félpénzzel
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          2
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="start-repeat-sign">
        </div>
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="end-repeat-sign">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c13fd345 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d0d5560 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82203c5d "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1be4176f "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 41e7a3c7 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d0d5560 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Én elmentem a vásárba félpénzzel
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          2
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="start-repeat-sign">
        </div>
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="end-repeat-sign">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c13fd345 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d0d5560 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82203c5d "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1be4176f "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 41e7a3c7 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d0d5560 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f61b2e31 "">
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
  'song-details': {
    document: `{
  "bpm": 96,
  "breakAfterBar": false,
  "entries": [
    {
      "notes": [
        {
          "lyrics": "Ta -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "va -",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "szi",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "szél",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ze -",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "t",
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "á -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "raszt,",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "rá -",
          "note": "e1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom,",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "rá -",
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom.",
          "note": "g",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Min -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "den",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ma -",
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "dár",
          "note": "e1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tár -",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sa -",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "t",
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vá -",
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "laszt,",
          "note": "a",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "rá -",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom,",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "b",
          "time": "fourth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "lyrics": "rá -",
          "note": "a",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom.",
          "note": "a",
          "time": "half"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "tavaszi-szel-vizet-araszt",
  "locale": "en",
  "origin": "International",
  "parked": true,
  "phrases": [
    8,
    15,
    25,
    32
  ],
  "published": false,
  "rowLength": 3,
  "tags": [
    "Children",
    "Easy"
  ],
  "time": "3/4",
  "title": "Tavaszi szél (próba)"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        3
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ec6e893f "C1Ta -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e7b0c983 "D2va -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ed96dbee "E3szi">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6feae1da "E3szél">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d51ff48b "D2vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f8d043ec "D2ze -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bf6b64ed "E3t">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5d65d70b "C1á -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6c1d1df "D2raszt,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry a3c67f45 "E3vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e65d9cc9 "E3rá -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 58b221ae "D2gom,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 21dd936c "D2vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry eca9dc40 "C1rá -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 7cc76a1c "G5gom.">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 2232bf2e "C1Min -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 96c06df6 "D2den">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 80be36d4 "E3ma -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 443083a0 "E3dár">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bfde34f3 "D2tár -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry da2eb3e1 "D2sa -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bf6b64ed "E3t">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2b2fb162 "C1vá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bfedcd15 "B7">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 777c5314 "A6laszt,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 21dd936c "D2vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f0f933ff "D2rá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry cc5294ec "C1gom,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8c4e57e8 "B7vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e822141d "A6rá -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1ef907ee "A6gom.">
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Tavaszi szél (próba)
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          3
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ec6e893f "C1Ta -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e7b0c983 "D2va -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ed96dbee "E3szi">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6feae1da "E3szél">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d51ff48b "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f8d043ec "D2ze -">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bf6b64ed "E3t">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5d65d70b "C1á -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6c1d1df "D2raszt,">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry a3c67f45 "E3vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e65d9cc9 "E3rá -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 58b221ae "D2gom,">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 21dd936c "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry eca9dc40 "C1rá -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7cc76a1c "G5gom.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2232bf2e "C1Min -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 96c06df6 "D2den">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 80be36d4 "E3ma -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 443083a0 "E3dár">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfde34f3 "D2tár -">
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry da2eb3e1 "D2sa -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bf6b64ed "E3t">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2b2fb162 "C1vá -">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 777c5314 "A6laszt,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 21dd936c "D2vi -">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f0f933ff "D2rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry cc5294ec "C1gom,">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8c4e57e8 "B7vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e822141d "A6rá -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1ef907ee "A6gom.">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Tavaszi szél (próba)
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          3
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ec6e893f "C1Ta -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e7b0c983 "D2va -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ed96dbee "E3szi">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6feae1da "E3szél">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d51ff48b "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f8d043ec "D2ze -">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bf6b64ed "E3t">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5d65d70b "C1á -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6c1d1df "D2raszt,">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry a3c67f45 "E3vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e65d9cc9 "E3rá -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 58b221ae "D2gom,">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 21dd936c "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry eca9dc40 "C1rá -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7cc76a1c "G5gom.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2232bf2e "C1Min -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 96c06df6 "D2den">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 80be36d4 "E3ma -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 443083a0 "E3dár">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfde34f3 "D2tár -">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry da2eb3e1 "D2sa -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bf6b64ed "E3t">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2b2fb162 "C1vá -">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 777c5314 "A6laszt,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 21dd936c "D2vi -">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f0f933ff "D2rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry cc5294ec "C1gom,">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8c4e57e8 "B7vi -">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry e822141d "A6rá -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1ef907ee "A6gom.">
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
  'inline-lyrics': {
    document: `{
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "lyrics": "Mennyből -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "a",
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "zz",
          "note": "b",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "an -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gyal",
          "note": "g",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "el -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "jött",
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "hoz -",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "zá -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tok,",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "pász -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "to -",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "rok,",
          "note": "g1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "pász -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "to -",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "rok,",
          "note": "g1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "hogy",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Bet -",
          "note": "g1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "le -",
          "note": "a1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "hem -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "be",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "si -",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "et -",
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ve",
          "note": "g1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "men -",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vén",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "lás -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sá -",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tok,",
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "lás -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sá -",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tok! -",
          "note": "c1",
          "time": "half"
        }
      ]
    }
  ],
  "isChristmas": true,
  "key": "mennybol-az-angyal",
  "origin": "Hungarian",
  "phrases": [
    9,
    15,
    25,
    31
  ],
  "published": true,
  "tags": [
    "Christmas"
  ],
  "time": "4/4",
  "title": "Mennyből az angyal"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e186c590 "C1Mennyből -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d308859f "C1a">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3985c891 "B7zz">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f464b779 "C1an -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8e28ac15 "G5gyal">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c04142d6 "E3el -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 182651a1 "E3jött">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry a370fbfe "D2hoz -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e2899e80 "E3zá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 862cc297 "C1tok,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry a7285b03 "E3pász -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1dc5e71e "A6to -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9fe8a52e "G5rok,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry a7285b03 "E3pász -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1dc5e71e "A6to -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9fe8a52e "G5rok,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry c6f3fa8a "G5hogy">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5aaa7ffc "G5Bet -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6664042d "A6le -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 454d717a "G5hem -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry cf10185f "E3be">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 06c2a343 "F4si -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2a252841 "F4et -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fa31520f "G5ve">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c48da427 "F4men -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e3b2244c "D2vén">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 3a053d45 "E3lás -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6463c580 "D2sá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 7244afba "C1tok,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3a053d45 "E3lás -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6463c580 "D2sá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 80dd983c "C1tok! -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
        <div class="second-bar-divider">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Mennyből az angyal
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e186c590 "C1Mennyből -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d308859f "C1a">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3985c891 "B7zz">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f464b779 "C1an -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8e28ac15 "G5gyal">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c04142d6 "E3el -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 182651a1 "E3jött">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a370fbfe "D2hoz -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e2899e80 "E3zá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 862cc297 "C1tok,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry a7285b03 "E3pász -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1dc5e71e "A6to -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9fe8a52e "G5rok,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry a7285b03 "E3pász -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1dc5e71e "A6to -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9fe8a52e "G5rok,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c6f3fa8a "G5hogy">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5aaa7ffc "G5Bet -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6664042d "A6le -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 454d717a "G5hem -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry cf10185f "E3be">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 06c2a343 "F4si -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2a252841 "F4et -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fa31520f "G5ve">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c48da427 "F4men -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3b2244c "D2vén">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3a053d45 "E3lás -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6463c580 "D2sá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7244afba "C1tok,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3a053d45 "E3lás -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6463c580 "D2sá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 80dd983c "C1tok! -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Mennyből az angyal
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e186c590 "C1Mennyből -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d308859f "C1a">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3985c891 "B7zz">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f464b779 "C1an -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8e28ac15 "G5gyal">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c04142d6 "E3el -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 182651a1 "E3jött">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a370fbfe "D2hoz -">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry e2899e80 "E3zá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 862cc297 "C1tok,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry a7285b03 "E3pász -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1dc5e71e "A6to -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9fe8a52e "G5rok,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry a7285b03 "E3pász -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1dc5e71e "A6to -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9fe8a52e "G5rok,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c6f3fa8a "G5hogy">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5aaa7ffc "G5Bet -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6664042d "A6le -">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 454d717a "G5hem -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry cf10185f "E3be">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 06c2a343 "F4si -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2a252841 "F4et -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fa31520f "G5ve">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c48da427 "F4men -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3b2244c "D2vén">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3a053d45 "E3lás -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6463c580 "D2sá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7244afba "C1tok,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3a053d45 "E3lás -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6463c580 "D2sá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 80dd983c "C1tok! -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
  'apply-lyrics-detects-phrases': {
    document: `{
  "artist": "Ludwig van Beethoven",
  "bpm": 100,
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "lyrics": "Joy -",
          "note": "e1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "A",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "lyrics": "ful,",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "joy -",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ful,",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "we",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "adore",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "thee,",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "God",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "of",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "glo -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ry,",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Lord",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "of",
          "note": "e1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "love;",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Hearts",
          "note": "d1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "un -",
          "note": "e1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "A'",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "lyrics": "fold",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "like",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "flow -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ers",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "be -",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "fore",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "thee,",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "open -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ing",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "to",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "the",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sun",
          "note": "d1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "above.",
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Melt",
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "the",
          "note": "d1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "B",
      "sectionStart": true,
      "startsRepeat": true
    },
    {
      "notes": [
        {
          "lyrics": "clouds",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "of",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sin",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "and",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sad -",
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ness;",
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "dri -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ve",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "the",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "dark",
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "of",
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "doubt",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "away.",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ],
      "sectionLabel": "A'",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "endsRepeat": true,
      "notes": [
        {
          "note": "c1",
          "time": "half"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "ode-to-joy",
  "origin": "German",
  "phrases": [
    6,
    13,
    22,
    28,
    36,
    43
  ],
  "published": true,
  "tags": [
    "Classical",
    "Easy"
  ],
  "time": "4/4",
  "title": "Ode to Joy"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 96803077 "E3Joy -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e97ed24b "E3ful,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry caf9e979 "F4joy -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 06523fa6 "G5ful,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5f9308af "G5we">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ac650285 "F4adore">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 52ffb7ca "E3thee,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry bdecdb39 "D2God">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e9dd5a72 "C1of">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e5217ac "C1glo -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 467347d6 "D2ry,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5c7589e9 "E3Lord">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c349ad1e "E3of">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 74e64f51 "D2love;">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 91b03e89 "D2Hearts">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 7b084f68 "E3un -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0249d6fd "E3fold">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9efa19ff "F4like">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b50a1998 "G5flow -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0176f95d "G5ers">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 65f7642e "F4be -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 217528c4 "E3fore">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5e363271 "D2thee,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 7e5bf5fc "C1open -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8b2092db "C1ing">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry de93e9e2 "D2to">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1f7aaad9 "E3the">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8391e926 "D2sun">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bf0039d9 "C1above.">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 9fbfcad2 "C1Melt">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="start-repeat-sign">
      </div>
      <div class="entry-editable entry-wrapper">
        <entry 3fb599a0 "D2the">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 95cc20a9 "D2clouds">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry becb9c0d "E3of">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 30a7b0c7 "C1sin">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 60afe9d2 "D2and">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f59e0d5e "E3sad -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4ff2978f "F4ness;">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry ee9fe9a4 "E3dri -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 04e26558 "C1ve">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fb599a0 "D2the">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 75d3033b "E3dark">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2ab9a090 "F4of">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 64399e56 "E3doubt">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2fbdbfdf "D2away.">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bcdaf043 "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 84baa5f2 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 82b3a588 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fb487338 "C1">
      </div>
      <div class="end-repeat-sign">
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Ode to Joy
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 96803077 "E3Joy -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e97ed24b "E3ful,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry caf9e979 "F4joy -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 06523fa6 "G5ful,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5f9308af "G5we">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ac650285 "F4adore">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 52ffb7ca "E3thee,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bdecdb39 "D2God">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry e9dd5a72 "C1of">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e5217ac "C1glo -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 467347d6 "D2ry,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5c7589e9 "E3Lord">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c349ad1e "E3of">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 74e64f51 "D2love;">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 91b03e89 "D2Hearts">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7b084f68 "E3un -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0249d6fd "E3fold">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9efa19ff "F4like">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b50a1998 "G5flow -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0176f95d "G5ers">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 65f7642e "F4be -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 217528c4 "E3fore">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e363271 "D2thee,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7e5bf5fc "C1open -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8b2092db "C1ing">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry de93e9e2 "D2to">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1f7aaad9 "E3the">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8391e926 "D2sun">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bf0039d9 "C1above.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9fbfcad2 "C1Melt">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="start-repeat-sign">
        </div>
        <div class="entry-wrapper">
          <entry 3fb599a0 "D2the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 95cc20a9 "D2clouds">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry becb9c0d "E3of">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 30a7b0c7 "C1sin">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 60afe9d2 "D2and">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f59e0d5e "E3sad -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4ff2978f "F4ness;">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ee9fe9a4 "E3dri -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 04e26558 "C1ve">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fb599a0 "D2the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 75d3033b "E3dark">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2ab9a090 "F4of">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 64399e56 "E3doubt">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2fbdbfdf "D2away.">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="end-repeat-sign">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Ode to Joy
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 96803077 "E3Joy -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e97ed24b "E3ful,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry caf9e979 "F4joy -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 06523fa6 "G5ful,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5f9308af "G5we">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ac650285 "F4adore">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 52ffb7ca "E3thee,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bdecdb39 "D2God">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry e9dd5a72 "C1of">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e5217ac "C1glo -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 467347d6 "D2ry,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5c7589e9 "E3Lord">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c349ad1e "E3of">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 74e64f51 "D2love;">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 91b03e89 "D2Hearts">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7b084f68 "E3un -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0249d6fd "E3fold">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9efa19ff "F4like">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b50a1998 "G5flow -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0176f95d "G5ers">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 65f7642e "F4be -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 217528c4 "E3fore">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e363271 "D2thee,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7e5bf5fc "C1open -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8b2092db "C1ing">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry de93e9e2 "D2to">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1f7aaad9 "E3the">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8391e926 "D2sun">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bf0039d9 "C1above.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9fbfcad2 "C1Melt">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="start-repeat-sign">
        </div>
        <div class="entry-wrapper">
          <entry 3fb599a0 "D2the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 95cc20a9 "D2clouds">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry becb9c0d "E3of">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 30a7b0c7 "C1sin">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 60afe9d2 "D2and">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f59e0d5e "E3sad -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4ff2978f "F4ness;">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry ee9fe9a4 "E3dri -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 04e26558 "C1ve">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fb599a0 "D2the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 75d3033b "E3dark">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2ab9a090 "F4of">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 64399e56 "E3doubt">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2fbdbfdf "D2away.">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 84baa5f2 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82b3a588 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="end-repeat-sign">
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
  'apply-lyrics-chords': {
    document: `{
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "lyrics": "Ta -",
          "note": "c1",
          "time": "eighth"
        },
        {
          "lyrics": "va -",
          "note": "e",
          "time": "eighth"
        }
      ],
      "sectionLabel": "C",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "lyrics": "szi",
          "note": "c",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "szél",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "g",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "zet",
          "note": "e1",
          "time": "eighth"
        },
        {
          "lyrics": "á -",
          "note": "c",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "raszt,",
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "e1",
          "time": "fourth"
        },
        {
          "lyrics": "rá -",
          "note": "g",
          "time": "fourth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "lyrics": "gom,",
          "note": "d1",
          "time": "eighth"
        },
        {
          "lyrics": "vi -",
          "note": "d",
          "time": "eighth"
        }
      ],
      "sectionLabel": "Dm",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "lyrics": "rá -",
          "note": "f",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom.",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Min -",
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "den",
          "note": "c1",
          "time": "eighth"
        },
        {
          "lyrics": "ma -",
          "note": "c",
          "time": "eighth"
        }
      ],
      "sectionLabel": "C",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "lyrics": "dár",
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tár -",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "lyrics": "sat",
          "note": "e1",
          "time": "eighth"
        },
        {
          "lyrics": "vá -",
          "note": "c",
          "time": "eighth"
        }
      ],
      "sectionLabel": "C",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "lyrics": "laszt,",
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "e1",
          "time": "fourth"
        },
        {
          "lyrics": "rá -",
          "note": "g",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom,",
          "note": "d1",
          "time": "eighth"
        },
        {
          "lyrics": "vi -",
          "note": "d",
          "time": "eighth"
        }
      ],
      "sectionLabel": "Dm",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "lyrics": "rá -",
          "note": "f",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom.",
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        },
        {
          "note": "c",
          "time": "eighth"
        }
      ],
      "sectionLabel": "C",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        },
        {
          "note": "a",
          "time": "eighth"
        },
        {
          "note": "e",
          "time": "eighth"
        }
      ],
      "sectionLabel": "Am",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        },
        {
          "note": "c",
          "time": "eighth"
        }
      ],
      "sectionLabel": "C",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        },
        {
          "note": "g",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        },
        {
          "note": "d",
          "time": "eighth"
        }
      ],
      "sectionLabel": "Dm",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "f",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        },
        {
          "note": "c",
          "time": "eighth"
        }
      ],
      "sectionLabel": "Am",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "b",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "fourth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        },
        {
          "note": "d",
          "time": "eighth"
        }
      ],
      "sectionLabel": "Dm",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "f",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        },
        {
          "note": "c",
          "time": "eighth"
        }
      ],
      "sectionLabel": "C",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        },
        {
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c2",
          "time": "eighth"
        },
        {
          "note": "a",
          "time": "eighth"
        }
      ],
      "sectionLabel": "Am",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        },
        {
          "note": "c2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        },
        {
          "note": "c2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f",
          "time": "eighth"
        },
        {
          "note": "a1",
          "time": "eighth"
        }
      ],
      "sectionLabel": "F",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        },
        {
          "note": "a1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f",
          "time": "eighth"
        },
        {
          "note": "a1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        },
        {
          "note": "c2",
          "time": "eighth"
        }
      ],
      "sectionLabel": "Am",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        },
        {
          "note": "c2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c2",
          "time": "eighth"
        },
        {
          "note": "a",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f",
          "time": "eighth"
        },
        {
          "note": "a1",
          "time": "eighth"
        }
      ],
      "sectionLabel": "F",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        },
        {
          "note": "a1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f",
          "time": "eighth"
        },
        {
          "note": "a1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        },
        {
          "note": "c",
          "time": "eighth"
        }
      ],
      "sectionLabel": "C",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "e",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "fourth"
        },
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "f1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "fourth"
        },
        {
          "note": "c1",
          "time": "fourth"
        },
        {
          "note": "e",
          "time": "fourth"
        }
      ],
      "sectionLabel": "Am",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "half"
        },
        {
          "note": "c1",
          "time": "half"
        },
        {
          "note": "e1",
          "time": "half"
        },
        {
          "note": "a1",
          "time": "half"
        },
        {
          "note": "c2",
          "time": "half"
        },
        {
          "note": "e2",
          "time": "half"
        }
      ],
      "sectionLabel": "Am - G - C",
      "sectionStart": true
    },
    {
      "notes": [
        {
          "note": "b1",
          "time": "half"
        },
        {
          "note": "g1",
          "time": "half"
        },
        {
          "note": "d2",
          "time": "half"
        },
        {
          "note": "g",
          "time": "half"
        },
        {
          "note": "b",
          "time": "half"
        },
        {
          "note": "d1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        },
        {
          "note": "e1",
          "time": "fourth"
        },
        {
          "note": "c1",
          "time": "fourth"
        },
        {
          "note": "c2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b1",
          "time": "fourth"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "tavaszi-szel-vizet-araszt-ketszolamu",
  "locale": "hu",
  "origin": "Hungarian",
  "phrases": [
    13,
    25,
    39,
    99
  ],
  "published": true,
  "tags": [
    "Folk",
    "Advanced"
  ],
  "time": "4/4",
  "title": "Tavaszi szél vizet áraszt"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 865308b0 "C1Ta -E3va -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ebe5aa49 "C1szi">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 45336182 "D2szél">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 588dbed5 "G5vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry a42ecfcb "E3zetC1á -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6417a48e "E3raszt,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5bc94a0a "E3vi -G5rá -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 759da125 "D2vi -D2gom,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ae9805e7 "F4rá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c675f2d1 "D2gom.">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 874d6bca "E3Min -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry cb430601 "C1denC1ma -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f1deb705 "E3dár">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bfde34f3 "D2tár -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry ace5fc96 "E3satC1vá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9219e208 "E3laszt,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5bc94a0a "E3vi -G5rá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 759da125 "D2vi -D2gom,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ae9805e7 "F4rá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c675f2d1 "D2gom.">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3966b25f "C1C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5e61a526 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ec2e35a1 "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5e61a526 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bcdaf043 "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry cedc30a5 "C1A6E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5e61a526 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ec2e35a1 "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6f61147a "E3C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5e61a526 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6428f9ee "E3G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 53e754fa "D2D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry a77f767f "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3966b25f "C1C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bfedcd15 "B7">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e90298f2 "A6">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 53e754fa "D2D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry a77f767f "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3966b25f "C1C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5e61a526 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 60ccecd4 "B7">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0412f677 "A6E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ec2e35a1 "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 32eee313 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bfedcd15 "B7">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9c2916f5 "A6">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b657d98b "A6C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 50a82d09 "E3C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b657d98b "A6C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b0f43ac0 "B7">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 57f7400c "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3563a5e4 "F4A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 32eee313 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 48090abb "C1A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 32eee313 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3563a5e4 "F4A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 32eee313 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b657d98b "A6C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 50a82d09 "E3C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b657d98b "A6C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b0f43ac0 "B7">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 57f7400c "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3563a5e4 "F4A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 32eee313 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 48090abb "C1A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 32eee313 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3563a5e4 "F4A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 32eee313 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6f61147a "E3C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5e61a526 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b628b849 "G5G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 57f7400c "G5">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e3db8633 "F4">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d1fbcb23 "C1A6E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 38c7f118 "E3A6A6E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3c2e1c35 "D2G5G5D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e103abae "G5C1C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6707f09f "B7">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e2c6c386 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6707f09f "B7">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
        <div class="second-bar-divider">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Tavaszi szél vizet áraszt
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 865308b0 "C1Ta -E3va -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ebe5aa49 "C1szi">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 45336182 "D2szél">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 588dbed5 "G5vi -">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry a42ecfcb "E3zetC1á -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6417a48e "E3raszt,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5bc94a0a "E3vi -G5rá -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 759da125 "D2vi -D2gom,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ae9805e7 "F4rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c675f2d1 "D2gom.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 874d6bca "E3Min -">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry cb430601 "C1denC1ma -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f1deb705 "E3dár">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfde34f3 "D2tár -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry ace5fc96 "E3satC1vá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9219e208 "E3laszt,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5bc94a0a "E3vi -G5rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 759da125 "D2vi -D2gom,">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry ae9805e7 "F4rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c675f2d1 "D2gom.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3966b25f "C1C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ec2e35a1 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry cedc30a5 "C1A6E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ec2e35a1 "G5">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6f61147a "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6428f9ee "E3G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 53e754fa "D2D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a77f767f "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3966b25f "C1C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e90298f2 "A6">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 53e754fa "D2D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a77f767f "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3966b25f "C1C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 60ccecd4 "B7">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0412f677 "A6E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ec2e35a1 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9c2916f5 "A6">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b657d98b "A6C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 50a82d09 "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b657d98b "A6C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b0f43ac0 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 57f7400c "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3563a5e4 "F4A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 48090abb "C1A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3563a5e4 "F4A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b657d98b "A6C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 50a82d09 "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b657d98b "A6C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b0f43ac0 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 57f7400c "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3563a5e4 "F4A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 48090abb "C1A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3563a5e4 "F4A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6f61147a "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b628b849 "G5G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 57f7400c "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d1fbcb23 "C1A6E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 38c7f118 "E3A6A6E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3c2e1c35 "D2G5G5D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry e103abae "G5C1C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6707f09f "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e2c6c386 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6707f09f "B7">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Tavaszi szél vizet áraszt
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 865308b0 "C1Ta -E3va -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ebe5aa49 "C1szi">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 45336182 "D2szél">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 588dbed5 "G5vi -">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry a42ecfcb "E3zetC1á -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6417a48e "E3raszt,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5bc94a0a "E3vi -G5rá -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 759da125 "D2vi -D2gom,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ae9805e7 "F4rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c675f2d1 "D2gom.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 874d6bca "E3Min -">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry cb430601 "C1denC1ma -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f1deb705 "E3dár">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfde34f3 "D2tár -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry ace5fc96 "E3satC1vá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9219e208 "E3laszt,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5bc94a0a "E3vi -G5rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 759da125 "D2vi -D2gom,">
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry ae9805e7 "F4rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c675f2d1 "D2gom.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3966b25f "C1C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ec2e35a1 "G5">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry cedc30a5 "C1A6E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ec2e35a1 "G5">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6f61147a "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6428f9ee "E3G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 53e754fa "D2D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a77f767f "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3966b25f "C1C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e90298f2 "A6">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 53e754fa "D2D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a77f767f "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3966b25f "C1C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 60ccecd4 "B7">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0412f677 "A6E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ec2e35a1 "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9c2916f5 "A6">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b657d98b "A6C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 50a82d09 "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b657d98b "A6C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b0f43ac0 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 57f7400c "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3563a5e4 "F4A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 48090abb "C1A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3563a5e4 "F4A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b657d98b "A6C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 50a82d09 "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b657d98b "A6C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b0f43ac0 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 57f7400c "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3563a5e4 "F4A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 48090abb "C1A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3563a5e4 "F4A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 32eee313 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6f61147a "E3C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e61a526 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b628b849 "G5G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 57f7400c "G5">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e3db8633 "F4">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d1fbcb23 "C1A6E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 38c7f118 "E3A6A6E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3c2e1c35 "D2G5G5D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry e103abae "G5C1C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6707f09f "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e2c6c386 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6707f09f "B7">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
  'shift-lyrics': {
    document: `{
  "bpm": 90,
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "lyrics": "Twin -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "kle",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "twin -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "kle",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "lit -",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tle",
          "note": "g1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "star,",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "How",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "I",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "what",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "you",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "are!",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Up",
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "a -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "bove",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "the",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "world",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "so",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "high,",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Like",
          "note": "d1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "a",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "dia -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "mond",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "in",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "the",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sky.",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Twin -",
          "note": "d1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "kle",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "twin -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "kle",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "lit -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tle",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "star,",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "How",
          "note": "g1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "I",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "won -",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "der",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "what",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "you",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "half"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "twinkle-twinkle-little-star",
  "locale": "en",
  "origin": "English",
  "phrases": [
    6,
    13,
    20,
    27,
    34,
    41
  ],
  "published": true,
  "tags": [
    "Children",
    "Easy"
  ],
  "time": "4/4",
  "title": "Twinkle, Twinkle, Little Star",
  "verses": [
    "When the blazing sun is gone,\\nWhen he nothing shines upon,\\nThen you show your little light,\\nTwinkle, twinkle, all the night."
  ]
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4e1ffa0c "C1Twin -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry dc0c0d19 "C1kle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2ab5b562 "G5twin -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e0af5eb "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 63c045aa "A6kle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 85be1d64 "A6lit -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6e54949b "G5tle">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 23a09440 "F4star,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1a8b05e8 "F4How">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1a361361 "E3I">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2009134c "E3what">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6298535c "D2you">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry a0686a58 "D2are!">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6ed06f85 "C1Up">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 50c45981 "G5a -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4dcf651f "G5bove">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 24eb017b "F4the">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d5530e62 "F4world">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bc70179a "E3so">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ba96fd04 "E3high,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ce285fa7 "D2Like">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry b395aeb4 "G5a">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 82d8b9ee "G5dia -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d6a7aa68 "F4mond">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4c168771 "F4in">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1f7aaad9 "E3the">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6516885d "E3sky.">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 58295f11 "D2Twin -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry dc0c0d19 "C1kle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4c35ee2c "C1twin -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 47e0300f "G5kle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c7802bc9 "G5lit -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0edd5613 "A6tle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 85d028d4 "A6star,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d84f8e4 "G5How">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry d2994c83 "F4I">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0e16e37b "F4won -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d3acdc73 "E3der">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2009134c "E3what">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6298535c "D2you">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fb487338 "C1">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
        <div class="second-bar-divider">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Twinkle, Twinkle, Little Star
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4e1ffa0c "C1Twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry dc0c0d19 "C1kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2ab5b562 "G5twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 63c045aa "A6kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 85be1d64 "A6lit -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6e54949b "G5tle">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 23a09440 "F4star,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1a8b05e8 "F4How">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1a361361 "E3I">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2009134c "E3what">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6298535c "D2you">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a0686a58 "D2are!">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6ed06f85 "C1Up">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 50c45981 "G5a -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4dcf651f "G5bove">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 24eb017b "F4the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d5530e62 "F4world">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bc70179a "E3so">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba96fd04 "E3high,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ce285fa7 "D2Like">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b395aeb4 "G5a">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82d8b9ee "G5dia -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d6a7aa68 "F4mond">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4c168771 "F4in">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1f7aaad9 "E3the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6516885d "E3sky.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 58295f11 "D2Twin -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry dc0c0d19 "C1kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4c35ee2c "C1twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 47e0300f "G5kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c7802bc9 "G5lit -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0edd5613 "A6tle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 85d028d4 "A6star,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d84f8e4 "G5How">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d2994c83 "F4I">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e16e37b "F4won -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d3acdc73 "E3der">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2009134c "E3what">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6298535c "D2you">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="remaining-verses">
    <div class="verse-group">
      <div class="remaining-verse">
        When the blazing sun is gone, When he nothing shines upon, Then you show your little light, Twinkle, twinkle, all the night.
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Twinkle, Twinkle, Little Star
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4e1ffa0c "C1Twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry dc0c0d19 "C1kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2ab5b562 "G5twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e0af5eb "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 63c045aa "A6kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 85be1d64 "A6lit -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6e54949b "G5tle">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 23a09440 "F4star,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1a8b05e8 "F4How">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1a361361 "E3I">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2009134c "E3what">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6298535c "D2you">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a0686a58 "D2are!">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6ed06f85 "C1Up">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 50c45981 "G5a -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4dcf651f "G5bove">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 24eb017b "F4the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d5530e62 "F4world">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry bc70179a "E3so">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba96fd04 "E3high,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ce285fa7 "D2Like">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b395aeb4 "G5a">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82d8b9ee "G5dia -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d6a7aa68 "F4mond">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4c168771 "F4in">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1f7aaad9 "E3the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6516885d "E3sky.">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 58295f11 "D2Twin -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry dc0c0d19 "C1kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4c35ee2c "C1twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 47e0300f "G5kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c7802bc9 "G5lit -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0edd5613 "A6tle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 85d028d4 "A6star,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d84f8e4 "G5How">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d2994c83 "F4I">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0e16e37b "F4won -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d3acdc73 "E3der">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2009134c "E3what">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6298535c "D2you">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="remaining-verses">
    <div class="verse-group">
      <div class="remaining-verse">
        When the blazing sun is gone, When he nothing shines upon, Then you show your little light, Twinkle, twinkle, all the night.
      </div>
    </div>
  </div>
</div>
`,
  },
  'clear-lyrics': {
    document: `{
  "bpm": 78,
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "g",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b",
          "time": "fourth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "note": "a",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "a",
          "time": "half"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "tavaszi-szel-vizet-araszt",
  "locale": "hu",
  "origin": "Hungarian",
  "phrases": [
    8,
    15,
    25,
    32
  ],
  "published": true,
  "tags": [
    "Folk"
  ],
  "time": "4/4",
  "title": "Tavaszi szél vizet áraszt"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6002770 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 527b9c21 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry fb487338 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bcdaf043 "G5">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 527b9c21 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d7565c16 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bfedcd15 "B7">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry e90298f2 "A6">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry aaf12dd8 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4bd04d97 "D2">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 3fec7191 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 8d6a11f5 "C1">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 60ccecd4 "B7">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9c2916f5 "A6">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9c2916f5 "A6">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
        <div class="second-bar-divider">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Tavaszi szél vizet áraszt
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 527b9c21 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 527b9c21 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e90298f2 "A6">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 60ccecd4 "B7">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9c2916f5 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9c2916f5 "A6">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Tavaszi szél vizet áraszt
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6002770 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 527b9c21 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry fb487338 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bcdaf043 "G5">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 527b9c21 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d7565c16 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bfedcd15 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry e90298f2 "A6">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry aaf12dd8 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4bd04d97 "D2">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 3fec7191 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 8d6a11f5 "C1">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 60ccecd4 "B7">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9c2916f5 "A6">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9c2916f5 "A6">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
  phrases: {
    document: `{
  "bpm": 90,
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "lyrics": "Twin -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "kle",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "twin -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "kle",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "lit -",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tle",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "star,",
          "note": "g1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "How",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "I",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "won -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "der",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "what",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "you",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "are!",
          "note": "c1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Up",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "a -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "bove",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "the",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "world",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "so",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "high,",
          "note": "d1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Like",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "a",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "dia -",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "mond",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "in",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "the",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sky.",
          "note": "d1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Twin -",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "kle",
          "note": "c1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "twin -",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "kle",
          "note": "g1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "lit -",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tle",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "star,",
          "note": "g1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "How",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "I",
          "note": "f1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "won -",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "der",
          "note": "e1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "what",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "you",
          "note": "d1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "are!",
          "note": "c1",
          "time": "half"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "twinkle-twinkle-little-star",
  "locale": "en",
  "origin": "English",
  "phrases": [
    3,
    5,
    13,
    27,
    34,
    41
  ],
  "published": true,
  "tags": [
    "Children",
    "Easy"
  ],
  "time": "4/4",
  "title": "Twinkle, Twinkle, Little Star",
  "verses": [
    "When the blazing sun is gone,\\nWhen he nothing shines upon,\\nThen you show your little light,\\nTwinkle, twinkle, all the night."
  ]
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4e1ffa0c "C1Twin -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry dc0c0d19 "C1kle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2ab5b562 "G5twin -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 47e0300f "G5kle">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 85be1d64 "A6lit -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0edd5613 "A6tle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry ba01a53c "G5star,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1a8b05e8 "F4How">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d2994c83 "F4I">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ba3fbe59 "E3won -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d3acdc73 "E3der">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 79ae2653 "D2what">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6298535c "D2you">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 306c6979 "C1are!">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 80acc358 "G5Up">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 50c45981 "G5a -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 78c86d06 "F4bove">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 24eb017b "F4the">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 5e2aea60 "E3world">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry bc70179a "E3so">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry db942c4e "D2high,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c09e68d8 "G5Like">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b395aeb4 "G5a">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 09c07595 "F4dia -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d6a7aa68 "F4mond">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0184a94f "E3in">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 1f7aaad9 "E3the">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9f2d4887 "D2sky.">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 4e1ffa0c "C1Twin -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry dc0c0d19 "C1kle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 2ab5b562 "G5twin -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 47e0300f "G5kle">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 85be1d64 "A6lit -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0edd5613 "A6tle">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ba01a53c "G5star,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 1a8b05e8 "F4How">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d2994c83 "F4I">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ba3fbe59 "E3won -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d3acdc73 "E3der">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 79ae2653 "D2what">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 6298535c "D2you">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 306c6979 "C1are!">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
        <div class="second-bar-divider">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Twinkle, Twinkle, Little Star
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4e1ffa0c "C1Twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry dc0c0d19 "C1kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2ab5b562 "G5twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 47e0300f "G5kle">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 85be1d64 "A6lit -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0edd5613 "A6tle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba01a53c "G5star,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1a8b05e8 "F4How">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d2994c83 "F4I">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba3fbe59 "E3won -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d3acdc73 "E3der">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 79ae2653 "D2what">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6298535c "D2you">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 306c6979 "C1are!">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 80acc358 "G5Up">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 50c45981 "G5a -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 78c86d06 "F4bove">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 24eb017b "F4the">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e2aea60 "E3world">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bc70179a "E3so">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry db942c4e "D2high,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c09e68d8 "G5Like">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b395aeb4 "G5a">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 09c07595 "F4dia -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d6a7aa68 "F4mond">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0184a94f "E3in">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1f7aaad9 "E3the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9f2d4887 "D2sky.">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4e1ffa0c "C1Twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry dc0c0d19 "C1kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2ab5b562 "G5twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 47e0300f "G5kle">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 85be1d64 "A6lit -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0edd5613 "A6tle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba01a53c "G5star,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1a8b05e8 "F4How">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d2994c83 "F4I">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba3fbe59 "E3won -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d3acdc73 "E3der">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 79ae2653 "D2what">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6298535c "D2you">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 306c6979 "C1are!">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="remaining-verses">
    <div class="verse-group">
      <div class="remaining-verse">
        When the blazing sun is gone, When he nothing shines upon, Then you show your little light, Twinkle, twinkle, all the night.
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Twinkle, Twinkle, Little Star
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4e1ffa0c "C1Twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry dc0c0d19 "C1kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2ab5b562 "G5twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 47e0300f "G5kle">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 85be1d64 "A6lit -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0edd5613 "A6tle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba01a53c "G5star,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1a8b05e8 "F4How">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d2994c83 "F4I">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba3fbe59 "E3won -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d3acdc73 "E3der">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 79ae2653 "D2what">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6298535c "D2you">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 306c6979 "C1are!">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 80acc358 "G5Up">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 50c45981 "G5a -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 78c86d06 "F4bove">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 24eb017b "F4the">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 5e2aea60 "E3world">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry bc70179a "E3so">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry db942c4e "D2high,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry c09e68d8 "G5Like">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b395aeb4 "G5a">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 09c07595 "F4dia -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d6a7aa68 "F4mond">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0184a94f "E3in">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1f7aaad9 "E3the">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9f2d4887 "D2sky.">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4e1ffa0c "C1Twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry dc0c0d19 "C1kle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2ab5b562 "G5twin -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 47e0300f "G5kle">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 85be1d64 "A6lit -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0edd5613 "A6tle">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba01a53c "G5star,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 1a8b05e8 "F4How">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d2994c83 "F4I">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ba3fbe59 "E3won -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d3acdc73 "E3der">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 79ae2653 "D2what">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 6298535c "D2you">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 306c6979 "C1are!">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="remaining-verses">
    <div class="verse-group">
      <div class="remaining-verse">
        When the blazing sun is gone, When he nothing shines upon, Then you show your little light, Twinkle, twinkle, all the night.
      </div>
    </div>
  </div>
</div>
`,
  },
  octave: {
    document: `{
  "bpm": 78,
  "breakAfterBar": true,
  "entries": [
    {
      "notes": [
        {
          "lyrics": "Ta -",
          "note": "c2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "va -",
          "note": "d2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "szi",
          "note": "e2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "szél",
          "note": "e2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "d2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ze -",
          "note": "d2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "t",
          "note": "e2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "á -",
          "note": "c2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "raszt,",
          "note": "d2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "e2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "rá -",
          "note": "e2",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom,",
          "note": "d2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "d2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "rá -",
          "note": "c2",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom.",
          "note": "g1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "Min -",
          "note": "c2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "den",
          "note": "d2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "ma -",
          "note": "e2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "dár",
          "note": "e2",
          "time": "dottedFourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "tár -",
          "note": "d2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "sa -",
          "note": "d2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "t",
          "note": "e2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vá -",
          "note": "c2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "b1",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "laszt,",
          "note": "a1",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "d2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "rá -",
          "note": "d2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "note": "e2",
          "time": "eighth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom,",
          "note": "c2",
          "time": "fourth"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "vi -",
          "note": "b1",
          "time": "fourth"
        }
      ]
    },
    {
      "forcedRowStart": [
        "a5"
      ],
      "notes": [
        {
          "lyrics": "rá -",
          "note": "a1",
          "time": "half"
        }
      ]
    },
    {
      "notes": [
        {
          "lyrics": "gom.",
          "note": "a1",
          "time": "half"
        }
      ]
    }
  ],
  "isChristmas": false,
  "key": "tavaszi-szel-vizet-araszt",
  "locale": "hu",
  "origin": "Hungarian",
  "phrases": [
    8,
    15,
    25,
    32
  ],
  "published": true,
  "tags": [
    "Folk"
  ],
  "time": "4/4",
  "title": "Tavaszi szél vizet áraszt"
}`,
    editing: `<div class="note-container">
  <div class="first-page-row row">
    <div class="time">
      <div>
        4
      </div>
      <div class="time-divider">
      </div>
      <div>
        4
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry cf6946a3 "C1Ta -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 0a835ede "D2va -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry a3b6a112 "E3szi">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 762f33fe "E3szél">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 320ab8e6 "D2vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 48e4ce27 "D2ze -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 236b98f1 "E3t">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 7c775a6f "C1á -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 056ef87a "D2raszt,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 9f9704c9 "E3vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 7057df4d "E3rá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry c28057a9 "D2gom,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry d06f2da7 "D2vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 31d41b15 "E3">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b726e4c4 "C1rá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 17416c47 "G5gom.">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-row row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry 2a4ac3f2 "C1Min -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 82bbaa91 "D2den">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry a368bc38 "E3ma -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 19c1f784 "E3dár">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="first-page-break">
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry dd98c8ae "D2tár -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ffbcd97c "D2sa -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 236b98f1 "E3t">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 4740e926 "C1vá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b0f43ac0 "B7">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry daee5468 "A6laszt,">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper phrase-start">
        <entry d06f2da7 "D2vi -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry f6bfb1da "D2rá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 31d41b15 "E3">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 9491f1f0 "C1gom,">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry b8969b13 "B7vi -">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
      </div>
    </div>
  </div>
  <div class="row">
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry 23682291 "A6rá -">
      </div>
    </div>
    <div class="bar">
      <div class="entry-editable entry-wrapper">
        <entry ac274282 "A6gom.">
      </div>
      <div class="bar-divider-container">
        <div class="bar-divider">
        </div>
        <div class="second-bar-divider">
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a4: `<div class="song-container">
  <div class="title-container">
    <h1>
      Tavaszi szél vizet áraszt
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry cf6946a3 "C1Ta -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0a835ede "D2va -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a3b6a112 "E3szi">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 762f33fe "E3szél">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 320ab8e6 "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 48e4ce27 "D2ze -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 236b98f1 "E3t">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7c775a6f "C1á -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 056ef87a "D2raszt,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9f9704c9 "E3vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7057df4d "E3rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c28057a9 "D2gom,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry d06f2da7 "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 31d41b15 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry b726e4c4 "C1rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 17416c47 "G5gom.">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2a4ac3f2 "C1Min -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82bbaa91 "D2den">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a368bc38 "E3ma -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 19c1f784 "E3dár">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry dd98c8ae "D2tár -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ffbcd97c "D2sa -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 236b98f1 "E3t">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4740e926 "C1vá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b0f43ac0 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry daee5468 "A6laszt,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d06f2da7 "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6bfb1da "D2rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 31d41b15 "E3">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9491f1f0 "C1gom,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b8969b13 "B7vi -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 23682291 "A6rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ac274282 "A6gom.">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
    a5: `<div class="song-container">
  <div class="title-container">
    <h1>
      Tavaszi szél vizet áraszt
    </h1>
  </div>
  <div class="note-container">
    <div class="first-page-row row">
      <div class="time">
        <div>
          4
        </div>
        <div class="time-divider">
        </div>
        <div>
          4
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry cf6946a3 "C1Ta -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 0a835ede "D2va -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a3b6a112 "E3szi">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 762f33fe "E3szél">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 320ab8e6 "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 48e4ce27 "D2ze -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 236b98f1 "E3t">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7c775a6f "C1á -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 056ef87a "D2raszt,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9f9704c9 "E3vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 7057df4d "E3rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry c28057a9 "D2gom,">
        </div>
      </div>
    </div>
    <div class="first-page-row row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d06f2da7 "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 31d41b15 "E3">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b726e4c4 "C1rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 17416c47 "G5gom.">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="first-page-break">
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 2a4ac3f2 "C1Min -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 82bbaa91 "D2den">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry a368bc38 "E3ma -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 19c1f784 "E3dár">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry dd98c8ae "D2tár -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ffbcd97c "D2sa -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 236b98f1 "E3t">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 4740e926 "C1vá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b0f43ac0 "B7">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry daee5468 "A6laszt,">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry d06f2da7 "D2vi -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry f6bfb1da "D2rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry 31d41b15 "E3">
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 9491f1f0 "C1gom,">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry b8969b13 "B7vi -">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
        </div>
      </div>
    </div>
    <div class="row">
      <div class="bar">
        <div class="entry-wrapper">
          <entry 23682291 "A6rá -">
        </div>
      </div>
      <div class="bar">
        <div class="entry-wrapper">
          <entry ac274282 "A6gom.">
        </div>
        <div class="bar-divider-container">
          <div class="bar-divider">
          </div>
          <div class="second-bar-divider">
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
  },
};
