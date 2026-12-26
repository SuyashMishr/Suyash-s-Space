// Only fields from the reviewed, public portfolio snapshot belong in chat.
const general = require('../data/general_info.json');
const projects = require('../data/projects.json');
const jobs = require('../data/experience.json').filter(job => !job.confidential);
const skills = require('../data/skills.json').technical;
const education = general.education;
const doc = (topic, answer) => ({ topic, answer });

module.exports = [
  doc('Suyash Mishra introduction background profile bio',
    general.name + ' is an ' + general.title + ' based in ' + general.location + '. ' +
    'He builds AI applications and web tools with Python and React.'),
  doc('skills skill stack technologies languages tools expertise programming',
    general.specializations.join(' · ') + '.\n' +
    Object.values(skills).flat().map(item => item.name).join(', ')),
  doc('experience work career job internship roles employer current company',
    jobs.map(job => job.position + ' at ' + job.company).join('\n')),
  doc('projects project portfolio built personal examples',
    projects.map(project => project.title + ' — ' + project.description).join('\n\n')),
  ...projects.map(project => doc(project.title + ' ' + project.technologies.join(' '),
    project.title + ' — ' + project.longDescription)),
  doc('education studied study college university degree graduation gpa cgpa',
    [education.degree, education.university, education.graduation_year, education.gpa].join(' · ')),
  doc('contact email reach hire hiring available availability opportunities location based live',
    [general.availability, general.location, general.email].join(' · ')),
  doc('github linkedin links social', general.github + '\n' + general.linkedin),
  doc('achievements awards competitions', general.achievements.join('\n')),
  doc('certifications courses certificates', general.certifications.join('\n'))
];
