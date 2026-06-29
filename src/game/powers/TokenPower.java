package game.powers;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.GameMap;

/**
 * TokenPower interface for all types of powers
 * @author Clarisse Tandra
 */
public interface TokenPower {

    /**
     * Applies the  power to push the target away from the actor using this power.
     * If either the actor or the target are not present on the game map, the method does nothing.
     *
     * @param actor  the actor who attacks
     * @param map    the game map where the actors are located.
     * @param target the target actor
     */
    void applyPower(Actor actor, GameMap map, Actor target);
}
