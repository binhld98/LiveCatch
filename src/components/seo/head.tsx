type HeadProps = {
  title?: string
  description?: string
}

/** Render one per screen: React 19 inserts a second <title> in front of the first, overriding the tab title. */
export function Head({ title = 'LiveCatch', description }: HeadProps) {
  return (
    <>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
    </>
  )
}
