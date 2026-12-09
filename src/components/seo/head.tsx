type HeadProps = {
  title?: string
  description?: string
}

/** The tab title, "LiveCatch" when there's none, and the description meta tag. React moves both into <head>. */
// Render one per screen: React 19 inserts a second <title> in front of the first, and the tab shows it.
export function Head({ title = 'LiveCatch', description }: HeadProps) {
  return (
    <>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
    </>
  )
}
