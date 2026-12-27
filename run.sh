#!/bin/bash

npm run dev > /dev/null 2>&1 &

cd frontend || exit
npm run dev > /dev/null 2>&1 &

wait