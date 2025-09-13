-- Создание таблиц для FitPro Coach App

-- 1. Таблица пользователей
CREATE TABLE users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('trainer', 'client')),
    name VARCHAR(255) NOT NULL,
    username VARCHAR(100),
    phone VARCHAR(20),
    bio TEXT,
    avatar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Таблица профилей клиентов (анкета)
CREATE TABLE client_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    age INTEGER,
    gender VARCHAR(20),
    height INTEGER,
    weight DECIMAL(5,2),
    activity_level VARCHAR(50),
    goal VARCHAR(50),
    health_conditions TEXT[],
    medications TEXT,
    allergies TEXT,
    injuries TEXT,
    experience VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Таблица упражнений
CREATE TABLE exercises (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50),
    muscle_groups TEXT[],
    equipment TEXT[],
    difficulty VARCHAR(20),
    video_url TEXT,
    technique TEXT,
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Таблица программ тренировок
CREATE TABLE workout_programs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    trainer_id UUID REFERENCES users(id),
    client_id UUID REFERENCES users(id),
    client_name VARCHAR(255),
    days JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    is_template BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Таблица заявок тренерам
CREATE TABLE trainer_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    client_id UUID REFERENCES users(id),
    trainer_id UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'pending',
    message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Таблица тренировок
CREATE TABLE workouts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    program_id UUID REFERENCES workout_programs(id),
    day_index INTEGER,
    exercises JSONB NOT NULL,
    duration INTEGER, -- в минутах
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Таблица статистики веса
CREATE TABLE weight_tracking (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    weight DECIMAL(5,2) NOT NULL,
    date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Создание индексов для оптимизации
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_client_profiles_user_id ON client_profiles(user_id);
CREATE INDEX idx_workout_programs_trainer_id ON workout_programs(trainer_id);
CREATE INDEX idx_workout_programs_client_id ON workout_programs(client_id);
CREATE INDEX idx_trainer_requests_trainer_id ON trainer_requests(trainer_id);
CREATE INDEX idx_trainer_requests_client_id ON trainer_requests(client_id);
CREATE INDEX idx_workouts_user_id ON workouts(user_id);
CREATE INDEX idx_weight_tracking_user_id ON weight_tracking(user_id);

-- Включение RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE trainer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_tracking ENABLE ROW LEVEL SECURITY;

-- Политики безопасности для пользователей
CREATE POLICY "Users can view their own data" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Политики для профилей клиентов
CREATE POLICY "Users can view their own profile" ON client_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON client_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON client_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Политики для упражнений (все могут читать)
CREATE POLICY "Anyone can view exercises" ON exercises
    FOR SELECT USING (true);

-- Политики для программ тренировок
CREATE POLICY "Users can view their programs" ON workout_programs
    FOR SELECT USING (
        auth.uid() = trainer_id OR 
        auth.uid() = client_id OR 
        is_template = true
    );

CREATE POLICY "Trainers can manage programs" ON workout_programs
    FOR ALL USING (auth.uid() = trainer_id);

-- Политики для заявок
CREATE POLICY "Users can view their requests" ON trainer_requests
    FOR SELECT USING (
        auth.uid() = trainer_id OR 
        auth.uid() = client_id
    );

CREATE POLICY "Users can create requests" ON trainer_requests
    FOR INSERT WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Trainers can update requests" ON trainer_requests
    FOR UPDATE USING (auth.uid() = trainer_id);

-- Политики для тренировок
CREATE POLICY "Users can view their workouts" ON workouts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their workouts" ON workouts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Политики для отслеживания веса
CREATE POLICY "Users can manage their weight data" ON weight_tracking
    FOR ALL USING (auth.uid() = user_id);

-- Вставка демо-данных
INSERT INTO users (id, email, password_hash, role, name, username, phone, bio) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'trainer@fitpro.ru', '$2a$10$rQZ8K9vL2mN3pO4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV', 'trainer', 'Главный тренер', 'trainer', '+7 (999) 123-45-67', 'Опытный тренер с 10-летним стажем'),
('550e8400-e29b-41d4-a716-446655440002', 'pavel@mail.ru', '$2a$10$rQZ8K9vL2mN3pO4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV', 'client', 'Павел', 'pavel', '+7 (999) 123-45-68', 'Целеустремленный клиент');

INSERT INTO client_profiles (user_id, age, gender, height, weight, activity_level, goal, health_conditions, experience) VALUES
('550e8400-e29b-41d4-a716-446655440002', 25, 'male', 180, 75.0, 'moderate', 'muscle-gain', ARRAY[]::TEXT[], 'intermediate');

INSERT INTO exercises (name, description, type, muscle_groups, equipment, difficulty, technique) VALUES
('Жим штанги лежа', 'Базовое упражнение для развития грудных мышц', 'strength', ARRAY['chest', 'triceps', 'shoulders'], ARRAY['barbell', 'bench'], 'intermediate', 'Лягте на скамью, возьмите штангу широким хватом, опустите к груди и выжмите вверх'),
('Отжимания на брусьях', 'Упражнение для трицепсов и грудных мышц', 'strength', ARRAY['triceps', 'chest'], ARRAY['dip_bars'], 'beginner', 'Возьмитесь за брусья, опуститесь вниз и выжмите себя вверх'),
('Подтягивания', 'Базовое упражнение для спины и бицепсов', 'strength', ARRAY['back', 'biceps'], ARRAY['pull_up_bar'], 'intermediate', 'Повисните на перекладине, подтянитесь до касания подбородком'),
('Тяга штанги в наклоне', 'Упражнение для развития мышц спины', 'strength', ARRAY['back', 'biceps'], ARRAY['barbell'], 'intermediate', 'Наклонитесь вперед, тяните штангу к животу'),
('Приседания со штангой', 'Базовое упражнение для ног', 'strength', ARRAY['legs', 'glutes'], ARRAY['barbell'], 'advanced', 'Положите штангу на плечи, приседайте до параллели'),
('Становая тяга', 'Комплексное упражнение для всего тела', 'strength', ARRAY['back', 'legs', 'glutes'], ARRAY['barbell'], 'advanced', 'Поднимите штангу с пола, держа спину прямой');

INSERT INTO workout_programs (id, name, description, trainer_id, client_id, client_name, days, is_template) VALUES
('660e8400-e29b-41d4-a716-446655440001', 'Базовая программа (1 неделя)', 'Шаблонная программа для начинающих', '550e8400-e29b-41d4-a716-446655440001', NULL, NULL, 
'[
  {
    "name": "День 1 - Грудь и трицепс",
    "exercises": [
      {"id": "ex1", "name": "Жим штанги лежа", "sets": 4, "reps": "8-12", "weight": "60-80кг", "rest": "90с"},
      {"id": "ex2", "name": "Отжимания на брусьях", "sets": 3, "reps": "10-15", "weight": "собственный вес", "rest": "60с"},
      {"id": "ex3", "name": "Жим гантелей лежа", "sets": 3, "reps": "10-12", "weight": "20-30кг", "rest": "60с"},
      {"id": "ex4", "name": "Разведение гантелей", "sets": 3, "reps": "12-15", "weight": "15-25кг", "rest": "45с"},
      {"id": "ex5", "name": "Французский жим", "sets": 3, "reps": "10-12", "weight": "15-25кг", "rest": "60с"},
      {"id": "ex6", "name": "Отжимания от пола", "sets": 3, "reps": "15-20", "weight": "собственный вес", "rest": "45с"}
    ]
  },
  {
    "name": "День 2 - Спина и бицепс",
    "exercises": [
      {"id": "ex7", "name": "Подтягивания", "sets": 4, "reps": "6-10", "weight": "собственный вес", "rest": "90с"},
      {"id": "ex8", "name": "Тяга штанги в наклоне", "sets": 4, "reps": "8-12", "weight": "50-70кг", "rest": "90с"},
      {"id": "ex9", "name": "Тяга гантели в наклоне", "sets": 3, "reps": "10-12", "weight": "20-30кг", "rest": "60с"},
      {"id": "ex10", "name": "Подъем штанги на бицепс", "sets": 3, "reps": "10-12", "weight": "20-30кг", "rest": "60с"},
      {"id": "ex11", "name": "Молотки с гантелями", "sets": 3, "reps": "12-15", "weight": "15-25кг", "rest": "45с"},
      {"id": "ex12", "name": "Концентрированные сгибания", "sets": 3, "reps": "10-12", "weight": "10-20кг", "rest": "45с"}
    ]
  },
  {
    "name": "День 3 - Ноги и плечи",
    "exercises": [
      {"id": "ex13", "name": "Приседания со штангой", "sets": 4, "reps": "8-12", "weight": "60-100кг", "rest": "120с"},
      {"id": "ex14", "name": "Становая тяга", "sets": 4, "reps": "6-10", "weight": "80-120кг", "rest": "120с"},
      {"id": "ex15", "name": "Выпады с гантелями", "sets": 3, "reps": "12-15", "weight": "15-25кг", "rest": "60с"},
      {"id": "ex16", "name": "Жим штанги стоя", "sets": 3, "reps": "8-12", "weight": "30-50кг", "rest": "90с"},
      {"id": "ex17", "name": "Махи гантелями в стороны", "sets": 3, "reps": "12-15", "weight": "10-20кг", "rest": "45с"},
      {"id": "ex18", "name": "Подъемы на носки", "sets": 4, "reps": "15-20", "weight": "собственный вес", "rest": "45с"}
    ]
  },
  {
    "name": "День 4 - Грудь и трицепс",
    "exercises": [
      {"id": "ex19", "name": "Жим гантелей лежа", "sets": 4, "reps": "8-12", "weight": "25-40кг", "rest": "90с"},
      {"id": "ex20", "name": "Отжимания на брусьях", "sets": 3, "reps": "10-15", "weight": "собственный вес", "rest": "60с"},
      {"id": "ex21", "name": "Разведение гантелей лежа", "sets": 3, "reps": "12-15", "weight": "15-25кг", "rest": "60с"},
      {"id": "ex22", "name": "Жим штанги на наклонной", "sets": 3, "reps": "8-12", "weight": "50-70кг", "rest": "90с"},
      {"id": "ex23", "name": "Французский жим лежа", "sets": 3, "reps": "10-12", "weight": "20-30кг", "rest": "60с"},
      {"id": "ex24", "name": "Отжимания узким хватом", "sets": 3, "reps": "12-15", "weight": "собственный вес", "rest": "45с"}
    ]
  },
  {
    "name": "День 5 - Спина и бицепс",
    "exercises": [
      {"id": "ex25", "name": "Тяга верхнего блока", "sets": 4, "reps": "10-12", "weight": "40-60кг", "rest": "90с"},
      {"id": "ex26", "name": "Тяга штанги в наклоне", "sets": 3, "reps": "8-12", "weight": "50-70кг", "rest": "90с"},
      {"id": "ex27", "name": "Тяга гантели одной рукой", "sets": 3, "reps": "10-12", "weight": "20-35кг", "rest": "60с"},
      {"id": "ex28", "name": "Подъем штанги на бицепс", "sets": 3, "reps": "10-12", "weight": "25-35кг", "rest": "60с"},
      {"id": "ex29", "name": "Молотки с гантелями", "sets": 3, "reps": "12-15", "weight": "15-25кг", "rest": "45с"},
      {"id": "ex30", "name": "Подтягивания обратным хватом", "sets": 3, "reps": "8-12", "weight": "собственный вес", "rest": "60с"}
    ]
  },
  {
    "name": "День 6 - Ноги и плечи",
    "exercises": [
      {"id": "ex31", "name": "Приседания с гантелями", "sets": 4, "reps": "12-15", "weight": "20-30кг", "rest": "90с"},
      {"id": "ex32", "name": "Румынская тяга", "sets": 4, "reps": "10-12", "weight": "60-80кг", "rest": "90с"},
      {"id": "ex33", "name": "Болгарские приседания", "sets": 3, "reps": "12-15", "weight": "собственный вес", "rest": "60с"},
      {"id": "ex34", "name": "Жим гантелей сидя", "sets": 3, "reps": "10-12", "weight": "20-30кг", "rest": "60с"},
      {"id": "ex35", "name": "Махи гантелями вперед", "sets": 3, "reps": "12-15", "weight": "10-20кг", "rest": "45с"},
      {"id": "ex36", "name": "Подъемы на носки с гантелями", "sets": 4, "reps": "15-20", "weight": "15-25кг", "rest": "45с"}
    ]
  },
  {
    "name": "День 7 - Отдых",
    "exercises": []
  }
]'::jsonb, true),
('660e8400-e29b-41d4-a716-446655440002', 'Программа тренировок Павел Мощь', 'Персональная программа для Павла', '550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'Павел',
'[
  {
    "name": "День 1 - Грудь и трицепс",
    "exercises": [
      {"id": "pavel-ex-1", "name": "Жим штанги лежа", "sets": 4, "reps": "8-12", "weight": "70кг", "rest": "90с", "notes": "Основное упражнение для груди"},
      {"id": "pavel-ex-2", "name": "Отжимания на брусьях", "sets": 3, "reps": "10-15", "weight": "собственный вес", "rest": "60с", "notes": "Для трицепсов"}
    ]
  },
  {
    "name": "День 2 - Спина и бицепс", 
    "exercises": [
      {"id": "pavel-ex-3", "name": "Подтягивания", "sets": 4, "reps": "6-10", "weight": "собственный вес", "rest": "90с", "notes": "База для спины"},
      {"id": "pavel-ex-4", "name": "Тяга штанги в наклоне", "sets": 4, "reps": "8-12", "weight": "60кг", "rest": "90с", "notes": "Толщина спины"}
    ]
  },
  {
    "name": "День 3 - Ноги и плечи",
    "exercises": [
      {"id": "pavel-ex-5", "name": "Приседания со штангой", "sets": 4, "reps": "8-12", "weight": "80кг", "rest": "120с", "notes": "Король упражнений"},
      {"id": "pavel-ex-6", "name": "Становая тяга", "sets": 4, "reps": "6-10", "weight": "100кг", "rest": "120с", "notes": "Для всего тела"}
    ]
  }
]'::jsonb, false);
