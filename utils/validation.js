const Joi = require('joi');

const loginSchema = Joi.object({
  username: Joi.string().required().min(3).max(50),
  password: Joi.string().required().min(6).max(100)
});

const studentCreateSchema = Joi.object({
  full_name: Joi.string().min(5).max(150).required(),
  group_name: Joi.string().min(2).max(20).required(),
  email: Joi.string().email().required(),
  age: Joi.number().integer().min(16).max(100).required(),
  active: Joi.boolean().optional().default(true)
});

const studentUpdateSchema = Joi.object({
  full_name: Joi.string().min(5).max(150).required(),
  group_name: Joi.string().min(2).max(20).required(),
  email: Joi.string().email().required(),
  age: Joi.number().integer().min(16).max(100).required(),
  active: Joi.boolean().required()
});

const studentPatchSchema = Joi.object({
  full_name: Joi.string().min(5).max(150),
  group_name: Joi.string().min(2).max(20),
  email: Joi.string().email(),
  age: Joi.number().integer().min(16).max(100),
  active: Joi.boolean()
}).min(1);

module.exports = {
  loginSchema,
  studentCreateSchema,
  studentUpdateSchema,
  studentPatchSchema
};