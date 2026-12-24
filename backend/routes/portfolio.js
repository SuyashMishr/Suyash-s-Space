const express = require('express');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const User = require('../models/User');
const router = express.Router();

const Portfolio = mongoose.model('Portfolio', new mongoose.Schema({
  _id: String,
  general: Object,
  skills: Object,
  experience: [Object]
}));

// Seed once, preserving existing projects and subsequent admin edits.
async function initializePortfolio() {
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
    const [content, projects, owner] = await Promise.all([
      Portfolio.findById('public').lean(),
      Project.find({ visibility: 'public', confidential: false })
        .sort({ priority: -1, createdAt: -1 })
        .select('title description longDescription technologies category status featured challenges solutions learnings tags links currentProgress upcomingFeatures')
        .lean(),
      User.findOne({ role: 'admin', isActive: true }).sort({ createdAt: 1 })
        .select('profilePhoto').lean()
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
      profilePhoto: owner?.profilePhoto,
      projects: projects.map(({ links, ...project }) => ({
        ...project, github: links?.github, demo: links?.demo || links?.live
      }))
    });
  } catch {
    res.sendStatus(503);
  }
});

module.exports = { router, initializePortfolio, Portfolio };
