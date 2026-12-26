const express = require('express');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const router = express.Router();

const Portfolio = mongoose.model('Portfolio', new mongoose.Schema({
  _id: String,
  general: Object,
  skills: Object,
  experience: [Object]
}));

// Seed once, preserving existing projects and subsequent admin edits.
// Quarantine withdrawn seed projects without repeating their names in source.
async function retireWorkSamples() {
  const { createHash } = require('node:crypto');
  const withdrawn = new Set([
    '2030824462b4f0d62332669f07972c664e3acf6e755813e0a381d55ef629b97e',
    '1046560b4518955ad90b42f40322e24e374bd9aa1cd7ad9e03522fd781e96503',
    'e15be3560dd21a05f1a09d7b6a3b062935c93cb0808a68df5efacc85917f654a',
    '8bc195030806955e2429d39df24061e7c69a9c0d4541bce3aa2ab09cfd443468'
  ]);
  const rows = await Project.find({ visibility: 'public' }).select('title').lean();
  const ids = rows.filter(row => withdrawn.has(
    createHash('sha256').update(row.title).digest('hex')
  )).map(row => row._id);
  if (ids.length) {
    await Project.updateMany({ _id: { $in: ids } }, { $set: {
      visibility: 'private', confidential: true, featured: false
    } });
  }
  const content = await Portfolio.findById('public').lean();
  if (!content) return;
  const changes = {};
  for (const job of require('../data/experience.json').slice(0, 2)) {
    const index = content.experience.findIndex(item => item.company === job.company &&
      (item.description?.startsWith('I build AI applications for enterprise clients') ||
       item.description?.endsWith('to help schools prepare multilingual lessons, curriculum materials and assessments.')));
    if (index >= 0) {
      for (const field of ['description', 'achievements', 'technologies']) {
        changes[`experience.${index}.${field}`] = job[field];
      }
    }
  }
  if (Object.keys(changes).length) {
    await Portfolio.updateOne({ _id: 'public', experience: content.experience }, { $set: changes });
  }
}

async function initializePortfolio() {
  await retireWorkSamples();
  if (await Portfolio.exists({ _id: 'public' })) return;
  if (!await Project.exists({})) {
    const projects = require('../data/projects.json');
    await Project.bulkWrite(projects.map(({ github, ...project }, index) => ({
      updateOne: {
        filter: { title: project.title },
        update: { $setOnInsert: {
          ...project, links: { github }, visibility: 'public', confidential: false, priority: 10 - index
        } },
        upsert: true
      }
    })));
  }
  await Portfolio.updateOne({ _id: 'public' }, { $setOnInsert: {
    general: require('../data/general_info.json'),
    experience: require('../data/experience.json'),
    skills: require('../data/skills.json')
  } }, { upsert: true });
}

router.get('/', async (req, res) => {
  try {
    const [content, projects] = await Promise.all([
      Portfolio.findById('public').lean(),
      Project.find({ visibility: 'public', confidential: false })
        .sort({ priority: -1, createdAt: -1 })
        .select('title description longDescription technologies category status featured challenges solutions learnings tags links currentProgress upcomingFeatures')
        .lean()
    ]);
    if (!content) return res.sendStatus(503);
    const { general, experience, skills } = content;
    const publicInfo = {};
    for (const key of Object.keys(require('../data/general_info.json'))) {
      publicInfo[key] = general[key];
    }
    res.json({
      general: publicInfo,
      experience: experience.filter(job => !job.confidential),
      skills,
      projects: projects.map(({ links, ...project }) => ({
        ...project, github: links?.github, demo: links?.demo || links?.live
      }))
    });
  } catch {
    res.sendStatus(503);
  }
});

module.exports = { router, initializePortfolio, Portfolio };
