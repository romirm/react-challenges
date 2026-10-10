import { z } from 'zod'

export const terms = ['Fall', 'Winter', 'Spring', 'Summer'] as const

export const courseSchema = z.object({
  term: z.enum(terms),
  number: z.string().regex(/^\d+(?:-\d+)?$/, 'Enter a course number such as 213 or 213-2.'),
  title: z.string(),
  meets: z.string(),

})

export const scheduleSchema = z.object({
  title: z.string(),
  courses: z.record(z.string(), courseSchema),
})

export type Course = z.infer<typeof courseSchema>
export type Term = Course['term']
export type Schedule = z.infer<typeof scheduleSchema>

export const catalogUrl = 'https://courses.cs.northwestern.edu/394/guides/data/cs-courses.php'
