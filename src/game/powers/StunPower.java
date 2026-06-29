package game.powers;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import game.attributes.StunEffect;

/**
 * StunPower class that stuns enemies for 3 ticks
 * @author Clarisse Tandra
 */
public class StunPower implements TokenPower {
    Display display = new Display();

    /**
     * Applies the  power to push the target away from the actor using this power.
     * If either the actor or the target are not present on the game map, the method does nothing.
     *
     * @param actor  the actor who attacks
     * @param map    the game map where the actors are located.
     * @param target the target actor
     */
    @Override
    public void applyPower(Actor actor, GameMap map, Actor target) {
        if (!map.contains(target) || !map.contains(actor)) {
            return;
        }

        display.println("Applying stun to: " + target);
        target.addStatusEffect(new StunEffect("Stun Effect", 3, 10));
    }
}
