package game.divinethings;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.GameMap;

/**
 * @author vanshika
 * Interface Divine Power used for powers of Dancing Lion
 */

public interface DivinePower {
    /**
     * execute method used to attack
     * @param attacker
     * @param target
     * @param map
     * @return
     */
    String execute(Actor attacker, Actor target, GameMap map);

    /**
     * To String method to dsipplay power being used
     * @return power being used currently
     */
    @Override
    String toString();


}

