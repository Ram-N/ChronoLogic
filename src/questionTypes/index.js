import { registerQuestionType } from './registry'
import closestEvent from './closestEvent'
import eventBetween from './eventBetween'
import eventOverlapDuration from './eventOverlapDuration'
import historicalNeighborhood from './historicalNeighborhood'
import timeGap from './timeGap'
import closestContemporary from './closestContemporary'
import whoCameFirst from './whoCameFirst'
import sharedLifetime from './sharedLifetime'
import lifetimeSandwich from './lifetimeSandwich'
import whoDoesntBelong from './whoDoesntBelong'
import whoAliveTogether from './whoAliveTogether'
import longestOverlap from './longestOverlap'
import timeTwins from './timeTwins'
import sameGeneration from './sameGeneration'
import personVsEvent from './personVsEvent'
import whoAliveDuring from './whoAliveDuring'
import howManyAlive from './howManyAlive'
import birthClosestEvent from './birthClosestEvent'
import historicalIntersection from './historicalIntersection'
import ageAtEvent from './ageAtEvent'
import whoWasOlder from './whoWasOlder'
import historicalAgeMatch from './historicalAgeMatch'
import deathOrder from './deathOrder'
import ageAtDeathOrder from './ageAtDeathOrder'

export function registerAllQuestionTypes() {
  // Phase 0: existing types
  registerQuestionType(timeGap)
  registerQuestionType(closestContemporary)

  // Phase 1: core new types
  registerQuestionType(whoCameFirst)
  registerQuestionType(sharedLifetime)
  registerQuestionType(lifetimeSandwich)
  registerQuestionType(whoDoesntBelong)

  // Phase 2: deeper types
  registerQuestionType(whoAliveTogether)
  registerQuestionType(longestOverlap)
  registerQuestionType(timeTwins)
  registerQuestionType(sameGeneration)

  // Phase 3: event-based types
  registerQuestionType(personVsEvent)
  registerQuestionType(whoAliveDuring)
  registerQuestionType(howManyAlive)
  registerQuestionType(birthClosestEvent)

  // Phase 4: advanced event types
  registerQuestionType(historicalIntersection)
  registerQuestionType(ageAtEvent)
  registerQuestionType(whoWasOlder)
  registerQuestionType(historicalAgeMatch)

  // Phase 5: ordering variations
  registerQuestionType(deathOrder)
  registerQuestionType(ageAtDeathOrder)

  // Phase 6: new Historia types
  registerQuestionType(closestEvent)
  registerQuestionType(eventBetween)
  registerQuestionType(eventOverlapDuration)
  registerQuestionType(historicalNeighborhood)
}
