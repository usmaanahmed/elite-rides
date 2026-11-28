// Width of one placeholder card while the sliders load (same sizes as PagedSlider):
// phones 1 card, small tablets 2, tablets 3, desktops 4. The gap between cards is 1.25rem.
export const FLEET_CARD_WIDTH =
  'w-full sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]'

// Page-width box (with the page's side padding) that holds a loading placeholder row
export const SKELETON_ROW_CLASSES = 'mx-auto flex max-w-[1440px] gap-5 overflow-hidden px-4 sm:px-6 lg:px-8'
