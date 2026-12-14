import { useEffect } from 'react';

const HOME = 'HireIQ: find out why your resume gets passed over';

// The words on the browser tab. With no title it's the home page's.
export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} | HireIQ` : HOME; }, [title]);
}
