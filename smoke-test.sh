#!/bin/bash
set -e

echo "Checking /docs..."
CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/docs)
if [ "$CODE" != "200" ]; then
  echo "Error: /docs returned $CODE"
  exit 1
fi
echo "Docs OK"

echo "Creating Project..."
RESP=$(curl -s -X POST http://localhost:3000/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"Smoke Test Project","slug":"smoke-test"}')
echo "Project Response: $RESP"
PROJECT_ID=$(echo $RESP | grep -o '"id":"[^"]*"' | cut -d'"' -f4)

if [ -z "$PROJECT_ID" ]; then
  echo "Failed to create project"
  exit 1
fi
echo "Project ID: $PROJECT_ID"

echo "Creating Label..."
RESP=$(curl -s -X POST http://localhost:3000/labels \
  -H "Content-Type: application/json" \
  -d '{"name":"Smoke Label","color":"#000000"}')
echo "Label Response: $RESP"
LABEL_ID=$(echo $RESP | grep -o '"id":"[^"]*"' | cut -d'"' -f4)

if [ -z "$LABEL_ID" ]; then
  echo "Failed to create label"
  exit 1
fi
echo "Label ID: $LABEL_ID"

echo "Creating Task..."
RESP=$(curl -s -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Smoke Task\",\"projectId\":\"$PROJECT_ID\",\"labelIds\":[\"$LABEL_ID\"]}")
echo "Task Response: $RESP"
TASK_ID=$(echo $RESP | grep -o '"id":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TASK_ID" ]; then
  echo "Failed to create task"
  exit 1
fi
echo "Task ID: $TASK_ID"

echo "Listing Tasks..."
LIST_RESP=$(curl -s "http://localhost:3000/tasks?projectId=$PROJECT_ID")
echo "List Response: $LIST_RESP"
if [[ "$LIST_RESP" != *"$TASK_ID"* ]]; then
  echo "Task not found in list"
  exit 1
fi

echo "Smoke Test Passed!"
