-- Lessons
CREATE TABLE lessons (
  id                   uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  title                text        NOT NULL,
  greek_title          text        NOT NULL,
  tags                 text[]      NOT NULL DEFAULT '{}',
  focus                text        NOT NULL,
  grammar_title        text        NOT NULL,
  grammar_rule_summary text        NOT NULL,
  culture_note         text        NOT NULL,
  level                text        NOT NULL,
  created_at           timestamptz NOT NULL DEFAULT now()
);

-- Grammar points (4 per lesson, ordered)
CREATE TABLE grammar_points (
  id            uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id     uuid    NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  greek_text    text    NOT NULL,
  romanization  text    NOT NULL,
  note          text    NOT NULL,
  display_order integer NOT NULL
);

CREATE INDEX grammar_points_lesson_id_idx ON grammar_points(lesson_id);

-- Vocabulary (5-6 per lesson)
CREATE TABLE vocabulary (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id           uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  word                text NOT NULL,
  pronunciation       text NOT NULL,
  part_of_speech      text NOT NULL,
  translation         text NOT NULL,
  example_sentence    text NOT NULL,
  example_translation text NOT NULL
);

CREATE INDEX vocabulary_lesson_id_idx ON vocabulary(lesson_id);

-- Exercises (4 per lesson, ordered)
CREATE TABLE exercises (
  id             uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id      uuid    NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  question       text    NOT NULL,
  correct_answer text    NOT NULL,
  hint_text      text    NOT NULL,
  display_order  integer NOT NULL
);

CREATE INDEX exercises_lesson_id_idx ON exercises(lesson_id);

-- Passages (exactly 1 per lesson)
CREATE TABLE passages (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id           uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  passage_title       text NOT NULL,
  greek_text          text NOT NULL,
  english_translation text NOT NULL,
  annotation_note     text NOT NULL,
  UNIQUE (lesson_id)
);

CREATE INDEX passages_lesson_id_idx ON passages(lesson_id);
