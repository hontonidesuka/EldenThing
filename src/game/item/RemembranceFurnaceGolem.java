package game.item;

import edu.monash.fit2099.engine.actors.Actor;
import game.action.TradeEffect;
import game.attributes.Healing;

/**
 * Class for Remembrance of the Furnace Golem.
 * This item can be traded with the Suspicious Trader.
 * When traded, the player is healed by 5 points for 30 turns.
 * Created by:
 * @author Rebecca Lim
 */

public class RemembranceFurnaceGolem extends Remembrance implements TradeEffect {

    /**
     * Constructor.
     */
    public RemembranceFurnaceGolem() {
        super("Remembrance of the Furnace Golem");
    }

    /**
     * Method to apply the trade effect of the item.
     * @return a string indicating the trade effect.
     */
    public String TradeEffect(Actor actor) {
        actor.addStatusEffect(new Healing(5, 30));
        return "You are being healed";
    }
}
