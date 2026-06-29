package game.divinethings;

import java.util.Map;
import java.util.Random;

/**
 * @author vanshika
 * Trnasition Class repossible to handle flow of trnasition
 */

public class Transition<T> {
    private T currentState;
    private Map<T, Double> transitionProbabilities;

    public Transition(T initialState, Map<T, Double> transitionProbabilities) {
        this.currentState = initialState;
        this.transitionProbabilities = transitionProbabilities;
    }

    public boolean isCurrentState(T state) {
        return this.currentState.equals(state);
    }

    /**
     * Transition method used to check if currentState can continue or can transfer to a new power
     * @return current state
     */
    public T transition() {
        Random random = new Random();
        double randomNumber = random.nextDouble() * 100;
        double cumulativeProbability = 0.0;

        for (Map.Entry<T, Double> entry : transitionProbabilities.entrySet()) {
            cumulativeProbability += entry.getValue();
            if (randomNumber <= cumulativeProbability) {
                currentState = entry.getKey();
                return currentState;
            }
        }
        return currentState;
    }
}
