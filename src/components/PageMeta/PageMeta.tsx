/**
 * Sets the document title and meta description for the current page.
 *
 * Relies on React 19's built-in support for hoisting <title>/<meta>/<link> tags
 * rendered anywhere in the component tree up into <head> — no react-helmet needed.
 */
export interface PageMetaProps {
  title: string;
  description?: string;
}

const PageMeta = ({ title, description }: PageMetaProps) => (
  <>
    <title>{title}</title>
    {description && <meta name="description" content={description} />}
  </>
);

export default PageMeta;
