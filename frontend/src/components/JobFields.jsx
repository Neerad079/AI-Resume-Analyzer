import { useDesk } from '../context/desk';
import Field from './Field';

const ASK = {
  title: { label: 'Job title', maxLength: 200, autoComplete: 'off' },
  company: { label: 'Company', maxLength: 200, autoComplete: 'off' },
  post: { label: 'Job post', as: 'textarea', className: 'job__post', placeholder: 'Paste the whole post. A link won’t work, because HireIQ doesn’t open web pages.' },
};

// The job you're applying for. It's kept while you move between tools, so you only fill it in once.
export default function JobFields({ tool, errors, clear }) {
  const { job, setJob, noJob } = useDesk();
  const asked = ['title', 'company', 'post'].filter((name) => tool.fields[name]);
  const field = (name) => {
    const id = tool.fields[name];
    return (
      <Field
        key={name} id={id} hint={tool.need.includes(name) ? undefined : 'Optional'} error={errors[id]} {...ASK[name]}
        value={job[name]} onChange={(e) => { setJob({ [name]: e.target.value }); clear(id); }}
      />
    );
  };
  const short = asked.filter((name) => name !== 'post');

  return (
    <div className="job">
      <div className="job__top">
        <h2>The job</h2>
        {asked.some((name) => job[name]) && <button type="button" className="link" onClick={noJob}>Clear it</button>}
      </div>
      {short.length > 1 ? <div className="job__pair">{short.map(field)}</div> : short.map(field)}
      {asked.includes('post') && field('post')}
    </div>
  );
}
