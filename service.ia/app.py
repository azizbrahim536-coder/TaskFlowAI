import os
from datetime import date
from typing import Literal

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from google import genai
from pydantic import BaseModel, Field, ValidationError


load_dotenv()

app = Flask(__name__)

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:4200",
                "http://127.0.0.1:4200"
            ]
        }
    }
)

api_key = os.getenv("GEMINI_API_KEY")
model_name = os.getenv(
    "GEMINI_MODEL",
    "gemini-2.5-flash"
)

if not api_key:
    raise RuntimeError(
        "GEMINI_API_KEY est absente du fichier .env"
    )

client = genai.Client(api_key=api_key)


TaskPriority = Literal[
    "LOW",
    "MEDIUM",
    "HIGH"
]


class GenerateSubtasksRequest(BaseModel):
    projectTitle: str = Field(
        min_length=3,
        max_length=150
    )

    description: str = Field(
        default="",
        max_length=3000
    )

    finalDueDate: str | None = None

    subtaskCount: int = Field(
        default=5,
        ge=2,
        le=12
    )

    defaultPriority: TaskPriority = "MEDIUM"

    language: Literal[
        "fr",
        "en",
        "ar"
    ] = "fr"


class GeneratedTask(BaseModel):
    title: str = Field(
        min_length=3,
        max_length=150
    )

    description: str = Field(
        default="",
        max_length=3000
    )

    priority: TaskPriority

    status: Literal["TODO"] = "TODO"

    dueDate: str | None = None

    position: int = Field(ge=0)


class GenerateSubtasksResponse(BaseModel):
    projectTitle: str

    taskCount: int = Field(ge=1)

    tasks: list[GeneratedTask]


@app.get("/api/ai/health")
def health():
    return jsonify({
        "status": "UP",
        "service": "TaskForge AI Service",
        "model": model_name
    })


@app.post("/api/ai/generate-subtasks")
def generate_subtasks():
    try:
        body = request.get_json(silent=True)

        if not body:
            return jsonify({
                "message": "Le corps JSON est obligatoire."
            }), 400

        user_request = (
            GenerateSubtasksRequest.model_validate(body)
        )

        language_instruction = {
            "fr": "Réponds entièrement en français.",
            "en": "Respond entirely in English.",
            "ar": "أجب باللغة العربية فقط."
        }[user_request.language]

        final_date_instruction = (
            f"""
La date limite finale du projet est :
{user_request.finalDueDate}.

Attribue une date pertinente à chaque sous-tâche.
Toutes les dates doivent être au format YYYY-MM-DD
et ne doivent pas dépasser cette date limite.
"""
            if user_request.finalDueDate
            else """
La date limite n'est pas précisée.
Utilise null comme valeur de dueDate
pour toutes les sous-tâches.
"""
        )

        prompt = f"""
Tu es un assistant expert en gestion de projets
et en découpage de grandes tâches.

Date actuelle : {date.today().isoformat()}

Grande tâche :
{user_request.projectTitle}

Description :
{user_request.description or "Aucune description"}

Nombre exact de sous-tâches demandé :
{user_request.subtaskCount}

Priorité par défaut :
{user_request.defaultPriority}

{final_date_instruction}

{language_instruction}

Règles obligatoires :

1. Génère exactement
   {user_request.subtaskCount} sous-tâches.

2. Les sous-tâches doivent être concrètes,
   claires, réalisables et ordonnées logiquement.

3. Chaque titre doit décrire une action précise.

4. Chaque description doit expliquer
   brièvement ce qui doit être réalisé.

5. Le statut de toutes les sous-tâches
   doit être TODO.

6. La position commence à 0
   et augmente de 1 pour chaque tâche.

7. Les priorités acceptées sont uniquement :
   LOW, MEDIUM ou HIGH.

8. Ne renvoie aucun texte en dehors
   de la structure JSON demandée.
"""

        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config={
                "temperature": 0.4,
                "response_mime_type": "application/json",
                "response_json_schema":
                    GenerateSubtasksResponse
                    .model_json_schema()
            }
        )

        if not response.text:
            return jsonify({
                "message":
                    "Gemini n'a retourné aucune réponse."
            }), 502

        generated_plan = (
            GenerateSubtasksResponse
            .model_validate_json(response.text)
        )

        result = generated_plan.model_dump()

        normalized_tasks = []

        for index, task in enumerate(result["tasks"]):
            task["position"] = index
            task["status"] = "TODO"

            if not user_request.finalDueDate:
                task["dueDate"] = None

            normalized_tasks.append(task)

        result["projectTitle"] = (
            user_request.projectTitle
        )

        result["tasks"] = normalized_tasks
        result["taskCount"] = len(normalized_tasks)

        return jsonify(result), 200

    except ValidationError as validation_error:
        return jsonify({
            "message": "Données invalides.",
            "errors": validation_error.errors(
                include_url=False
            )
        }), 400

    except Exception as error:
        app.logger.exception(
            "Erreur pendant la génération IA"
        )

        return jsonify({
            "message":
                "Impossible de générer les sous-tâches.",
            "details": str(error)
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5002,
        debug=True
    )