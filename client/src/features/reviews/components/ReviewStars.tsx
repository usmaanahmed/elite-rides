type ReviewStarsProps = {
  // How many stars are filled (0 to 5)
  rating: number
  // Size classes of one star, e.g. "h-4 w-4"
  sizeClass: string
}

// Shows 5 stars: the first "rating" stars are gold, the rest are dim
export function ReviewStars({ rating, sizeClass }: ReviewStarsProps) {
  const starNumbers = [1, 2, 3, 4, 5]

  return (
    <div className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {starNumbers.map((starNumber) => (
        <svg
          key={starNumber}
          viewBox="0 0 20 20"
          aria-hidden="true"
          className={`${sizeClass} ${starNumber <= Math.round(rating) ? 'text-amber-400' : 'text-white/15'}`}
          fill="currentColor"
        >
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8L10 1.5z" />
        </svg>
      ))}
    </div>
  )
}
