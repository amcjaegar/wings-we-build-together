import type { Chapter } from '../types/book';
import { letterBlocks } from '../lib/letters';

// The two long letters live in plain text files so you can paste them in
// without worrying about quotes or code. See src/content/letters/.
import letterFirstMonth from '../content/letters/month-01-the-bird-who-found-me-in-the-dark.txt?raw';
import letterSecondMonth from '../content/letters/month-02-the-bird-who-chose-to-stay.txt?raw';

/* ====================================================================
 *  THE CHAPTER LIST
 *  --------------------------------------------------------------------
 *  The book is built entirely from this array. Add a chapter to the end
 *  and the app will automatically:
 *    - paginate it,
 *    - renumber the pages,
 *    - move the ribbon bookmark to the new final page,
 *    - close the book at the new ending.
 *
 *  Nothing in /components needs to change. See README.md ("Adding next
 *  month's chapter") for a step-by-step guide.
 *
 *  Text markup:  *italic*   **bold**   \n = line break
 * ==================================================================== */

export const chapters: Chapter[] = [
  /* ---------------------------------------------------------------
   *  INTRODUCTION  (The Prologue + The Dedication)
   * ------------------------------------------------------------- */
  {
    id: 'introduction',
    label: 'Introduction',
    pages: [
      {
        type: 'text',
        variant: 'prologue',
        title: 'The Prologue',
        ornament: 'feather',
        content: [
          'This is not a story about a perfect man or an unbroken phoenix.',
          'It is a story about two souls who met carrying their own wounds, who found something unexpected in one another, and who began building something neither could have built alone.',
          'Each letter holds a month of our journey. Some pages may carry laughter; others may hold uncertainty, longing, or pain. But every page is a piece of something real, told through the language of a little fantasy we made our own.',
          'The story is still being written.',
          'And as long as there are more days to share, more memories to make, and more reasons to choose each other, there will be another letter.',
          { type: 'center', text: '**These are the wings we build together.**' },
        ],
      },
      {
        type: 'text',
        variant: 'dedication',
        kicker: 'The Dedication',
        title: 'The Wings We Build Together',
        ornament: 'star',
        content: [
          { type: 'center', text: '*For my Crs.tn~*' },
          'To the soul who found me when I had forgotten what it meant to feel alive.',
          'You came into my world with wounded wings, carrying stories of pain I could never fully understand. I never imagined that the little bird I once wished to protect would become the woman I would want to spend my life with.',
          'This book is for you.',
          'For every smile, every tear, every quiet moment, every difficult conversation, and every memory that has become a part of us.',
          'It is for the days when loving each other feels effortless, and for the days when we must remind ourselves why we chose to stay.',
          'I cannot promise that every page of our story will be perfect. But I hope that, through every month, every letter, and every season, we continue choosing one another.',
          'Because perhaps love was never about finding someone who could fly without falling.',
          'Perhaps it was about finding someone with whom we could build our wings again.',
          { type: 'signature', text: '**With all my love,**\n*Your Andrii~*' },
          { type: 'divider' },
          { type: 'center', text: '*Written by Andree,*\n*for Cristine.*' },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------
   *  THE FIRST MONTH
   * ------------------------------------------------------------- */
  {
    id: 'month-01',
    label: 'The First Month',
    month: 1,
    date: '2026-10-24',
    pages: [
      {
        type: 'text',
        variant: 'letter',
        title: 'An Open Letter to the Bird Who Found Me in the Dark',
        ornament: 'feather',
        content: letterBlocks(letterFirstMonth, {
          fileHint: 'src/content/letters/month-01-the-bird-who-found-me-in-the-dark.txt',
        }),
      },
    ],
  },

  /* ---------------------------------------------------------------
   *  THE SECOND MONTH
   * ------------------------------------------------------------- */
  {
    id: 'month-02',
    label: 'The Second Month',
    month: 2,
    date: '2026-11-24',
    pages: [
      {
        type: 'text',
        variant: 'letter',
        title: 'An Open Letter to the Bird Who Chose to Stay',
        subtitle: 'THE SECOND CHAPTER',
        ornament: 'star',
        content: letterBlocks(letterSecondMonth, {
          fileHint: 'src/content/letters/month-02-the-bird-who-chose-to-stay.txt',
          // The last line receives its own grand presentation …
          finaleLine: 'Every day. Every time. For the rest of our lives.',
          // … and this many paragraphs before it are styled as "the promise".
          promiseCount: 2,
        }),
      },
    ],
  },

  /* ---------------------------------------------------------------
   *  ADD NEXT MONTH HERE  ↓   (copy the template below, remove the // marks)
   * ---------------------------------------------------------------
   *
   * {
   *   id: 'month-03',
   *   label: 'The Third Month',
   *   month: 3,
   *   date: '2026-12-24',
   *   // music: '/assets/audio/month-03.mp3',                 // optional
   *   // specialMessage: 'Three months of choosing you.',     // optional
   *   pages: [
   *     {
   *       type: 'text',
   *       variant: 'letter',
   *       title: 'Another Month With You',
   *       content: [
   *         'My letter goes here...',
   *         'Each string is one paragraph. Long letters flow onto more pages by themselves.',
   *       ],
   *     },
   *     { type: 'image', src: '/assets/images/month-03.jpg', caption: 'Another memory together.' },
   *     {
   *       type: 'gallery',
   *       photos: [
   *         { src: '/assets/images/month-03-a.jpg', caption: 'Coffee dates' },
   *         { src: '/assets/images/month-03-b.jpg', caption: 'Late walks' },
   *       ],
   *     },
   *   ],
   * },
   */
];
