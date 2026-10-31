import { z } from 'zod'
import { parseMeeting } from './meetings'

export const terms = ['Fall', 'Winter', 'Spring', 'Summer'] as const

export const courseSchema = z.object({
  term: z.enum(terms),
  number: z.string().regex(/^\d+(?:-\d+)?$/, 'Enter a course number such as 213 or 213-2.'),
  title: z.string().trim().min(2, 'Enter a title with at least two characters.'),
  meets: z.string().trim().refine(
    value => value === '' || parseMeeting(value) !== null,
    'Enter days and a start–end time, such as MWF 12:00-13:20.',
  ),
})

export const scheduleSchema = z.object({
  title: z.string(),
  courses: z.record(z.string(), courseSchema),
})

export type Course = z.infer<typeof courseSchema>
export type Term = Course['term']
export type Schedule = z.infer<typeof scheduleSchema>

export const catalogUrl = 'https://courses.cs.northwestern.edu/394/guides/data/cs-courses.php'
