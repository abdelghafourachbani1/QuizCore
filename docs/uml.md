# Diagramme de classes

`Classroom` correspond à l'entité « Class » du brief (`class` est un mot réservé en TypeScript).

```mermaid
classDiagram
    direction LR

    class User {
        +ObjectId id
        +string name
        +string email
        -string password
        +Role role
    }
    class Classroom {
        +ObjectId id
        +string name
        +string description
        +string code
    }
    class Invitation {
        +ObjectId id
        +InvitationStatus status
        +Date respondedAt
    }
    class Quiz {
        +ObjectId id
        +string title
        +string description
        +QuizStatus status
        +QuizSource source
        +Date publishedAt
        +Date closedAt
    }
    class Question {
        +ObjectId id
        +string statement
        +number points
        +QuestionType type
        +ChoiceMode choiceMode
        +string gradingGuidelines
    }
    class Option {
        +ObjectId id
        +string text
        +boolean isCorrect
    }
    class Attempt {
        +ObjectId id
        +AttemptStatus status
        +number totalScore
        +number maxScore
        +number percentage
        +Date submittedAt
    }
    class Answer {
        +QuestionType type
        +ObjectId[] selectedOptionIds
        +string text
        +number maxPoints
        +number pointsAwarded
        +boolean graded
        +string comment
    }
    class AiSuggestion {
        +number points
        +string comment
    }

    class Role {
        <<enumeration>>
        FORMATEUR
        APPRENANT
    }
    class InvitationStatus {
        <<enumeration>>
        PENDING
        ACCEPTED
        REJECTED
    }
    class QuizStatus {
        <<enumeration>>
        DRAFT
        PUBLISHED
        CLOSED
    }
    class QuizSource {
        <<enumeration>>
        MANUAL
        AI
    }
    class QuestionType {
        <<enumeration>>
        QCM
        EXPLAIN
    }
    class ChoiceMode {
        <<enumeration>>
        SINGLE
        MULTIPLE
    }
    class AttemptStatus {
        <<enumeration>>
        PENDING_GRADING
        GRADED
    }

    User "1" --> "0..*" Classroom : owner (formateur)
    User "0..*" --> "0..*" Classroom : members (apprenants)
    Classroom "1" --> "0..*" Invitation
    User "1" --> "0..*" Invitation : learner
    User "1" --> "0..*" Invitation : invitedBy
    Classroom "1" --> "0..*" Quiz
    User "1" --> "0..*" Quiz : owner (formateur)
    Quiz "1" *-- "0..*" Question
    Question "1" *-- "0..*" Option
    Quiz "1" --> "0..*" Attempt
    User "1" --> "0..*" Attempt : learner
    Attempt "1" *-- "1..*" Answer
    Answer "0..*" --> "1" Question
    Answer "1" *-- "0..1" AiSuggestion

    User ..> Role
    Invitation ..> InvitationStatus
    Quiz ..> QuizStatus
    Quiz ..> QuizSource
    Question ..> QuestionType
    Question ..> ChoiceMode
    Attempt ..> AttemptStatus
```

- **Losange plein (composition)** : l'objet est imbriqué dans le document parent et n'existe pas sans lui.
- **Flèche simple** : référence par `ObjectId` vers une autre collection.
- Un quiz a au moins une question dès sa publication ; un QCM a au moins deux propositions.
