package game.item;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.attributes.ActorAttributeOperations;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttribute;
import edu.monash.fit2099.engine.actors.attributes.BaseActorAttributes;
import game.action.TradeEffect;

/**
 * Class for Remembrance of the Dancing Lion.
 * This item can be traded with the Suspicious Trader.
 * When traded, the player's maximum mana is increased by 100 and health is increased by 50.
 * Created by:
 * @author Rebecca Lim
 */

public class RemembranceDancingLion extends Remembrance implements TradeEffect {

    /**
     * Constructor.
     */
    public RemembranceDancingLion() {
        super("Remembrance of the Dancing Lion");
    }

    /**
     * Method to apply the trade effect of the item.
     * @return a string indicating the trade effect.
     */
    public String TradeEffect(Actor actor) {
        actor.modifyAttributeMaximum(BaseActorAttributes.MANA, ActorAttributeOperations.INCREASE, 100);
        actor.modifyAttribute(BaseActorAttributes.HEALTH, ActorAttributeOperations.INCREASE, 50);
        return "Increased maximum mana by 100 and health by 50";
    }
}
