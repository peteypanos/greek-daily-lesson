require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8')
const start = html.indexOf('var LESSONS = ')
const end = html.indexOf('\nvar KEYS')
if (start === -1 || end === -1) throw new Error('Could not locate LESSONS in index.html')
const lessonsJs = html.slice(start, end).replace(/^var LESSONS = /, '').replace(/;\s*$/, '')
// eslint-disable-next-line no-eval
const LESSONS = eval('(' + lessonsJs + ')')

async function seed() {
  for (const [key, lesson] of Object.entries(LESSONS)) {
    const { data: lessonRow, error: lessonErr } = await supabase
      .from('lessons')
      .insert({
        title: lesson.lessonTitle,
        greek_title: lesson.greekTitle,
        tags: lesson.tags,
        level: lesson.tags[1],
        focus: lesson.focus,
        grammar_title: lesson.grammar.title,
        grammar_rule_summary: lesson.grammar.rule,
        culture_note: lesson.culture
      })
      .select('id')
      .single()

    if (lessonErr) throw new Error(`lessons [${key}]: ${lessonErr.message}`)

    if (lesson.grammar.points?.length) {
      const { error } = await supabase.from('grammar_points').insert(
        lesson.grammar.points.map((p, i) => ({
          lesson_id: lessonRow.id,
          greek_text: p.gk,
          romanization: p.rom,
          note: p.note,
          display_order: i
        }))
      )
      if (error) throw new Error(`grammar_points [${key}]: ${error.message}`)
    }

    if (lesson.vocabulary?.length) {
      const { error } = await supabase.from('vocabulary').insert(
        lesson.vocabulary.map(v => ({
          lesson_id: lessonRow.id,
          word: v.gk,
          pronunciation: v.pron,
          part_of_speech: v.pos,
          translation: v.tr,
          example_sentence: v.ex,
          example_translation: v.exTr
        }))
      )
      if (error) throw new Error(`vocabulary [${key}]: ${error.message}`)
    }

    if (lesson.exercises?.length) {
      const { error } = await supabase.from('exercises').insert(
        lesson.exercises.map((ex, i) => ({
          lesson_id: lessonRow.id,
          question: ex.prompt,
          correct_answer: ex.answer,
          hint_text: ex.hint,
          display_order: i
        }))
      )
      if (error) throw new Error(`exercises [${key}]: ${error.message}`)
    }

    if (lesson.passage) {
      const { error } = await supabase.from('passages').insert({
        lesson_id: lessonRow.id,
        passage_title: lesson.passage.title,
        greek_text: lesson.passage.gk,
        english_translation: lesson.passage.tr,
        annotation_note: lesson.passage.note
      })
      if (error) throw new Error(`passages [${key}]: ${error.message}`)
    }

    console.log(`Inserted: ${lesson.lessonTitle}`)
  }
  console.log('Seed complete.')
}

seed().catch(err => {
  console.error(err.message)
  process.exit(1)
})
